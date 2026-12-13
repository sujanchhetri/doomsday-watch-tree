//! Builds `index.html` from `data/titles.toml` and `templates/page.html`.
//!
//! Usage:
//!     cargo run --release            # build index.html
//!     cargo run --release -- --check # fail if index.html is out of date (for CI)

use serde::Deserialize;
use std::collections::BTreeSet;
use std::fmt::Write as _;
use std::{env, fs, process};

const DATA: &str = "data/titles.toml";
const TEMPLATE: &str = "templates/page.html";
const OUTPUT: &str = "index.html";

#[derive(Deserialize)]
struct Data {
    event: Event,
    #[serde(rename = "branch")]
    branches: Vec<Branch>,
}

#[derive(Deserialize)]
struct Event {
    name: String,
    dates: String,
    /// Release date (YYYY-MM-DD) for the live countdown.
    release: String,
}

#[derive(Deserialize)]
struct Branch {
    name: String,
    tagline: String,
    accent: String,
    #[serde(rename = "title", default)]
    titles: Vec<Title>,
}

#[derive(Deserialize)]
struct Title {
    num: u32,
    title: String,
    year: String,
    kind: String,
    priority: Priority,
    why: String,
}

#[derive(Deserialize, Clone, Copy)]
#[serde(rename_all = "lowercase")]
enum Priority {
    Must,
    Rec,
}

impl Priority {
    fn tag(self) -> &'static str {
        match self {
            Priority::Must => r#"<span class="tag must">Must</span>"#,
            Priority::Rec => r#"<span class="tag rec">Rec</span>"#,
        }
    }
}

/// Escape text for safe use inside HTML content and attributes.
fn esc(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(c),
        }
    }
    out
}

/// Accept only #rgb / #rrggbb so a typo can't break the page's CSS.
fn valid_hex(c: &str) -> bool {
    let h = c.strip_prefix('#').unwrap_or("");
    (h.len() == 3 || h.len() == 6) && h.chars().all(|ch| ch.is_ascii_hexdigit())
}

fn validate(d: &Data) -> Result<(), String> {
    let mut errors = Vec::new();
    let mut seen = BTreeSet::new();
    if d.branches.is_empty() {
        errors.push("no [[branch]] entries found".to_string());
    }
    for b in &d.branches {
        if !valid_hex(&b.accent) {
            errors.push(format!("branch \"{}\": accent \"{}\" is not a hex colour like #ff4d5e", b.name, b.accent));
        }
        if b.titles.is_empty() {
            errors.push(format!("branch \"{}\" has no titles", b.name));
        }
        for t in &b.titles {
            if !seen.insert(t.num) {
                errors.push(format!("number {} is used more than once (\"{}\")", t.num, t.title));
            }
        }
    }
    // Release-order numbers should run 1..=N with no gaps.
    let total = seen.len() as u32;
    let missing: Vec<String> = (1..=total).filter(|n| !seen.contains(n)).map(|n| n.to_string()).collect();
    if !missing.is_empty() {
        errors.push(format!("release-order numbers should run 1 to {total}; missing: {}", missing.join(", ")));
    }
    if errors.is_empty() { Ok(()) } else { Err(errors.join("\n  • ")) }
}

fn render_branches(d: &Data) -> String {
    let mut html = String::new();
    for (bi, b) in d.branches.iter().enumerate() {
        // Staggered entrance animation: branches, then their cards.
        let branch_delay = 2.1 + bi as f32 * 0.15;
        let _ = write!(
            html,
            "    <li class=\"branch\" style=\"--accent:{accent};--d:{bd:.2}s\">\n      \
             <div class=\"branch-head\">\n        <h3>{name}</h3>\n        <small>{tag}</small>\n      </div>\n      \
             <ul class=\"leaves\">\n",
            accent = b.accent,
            bd = branch_delay,
            name = esc(&b.name),
            tag = esc(&b.tagline),
        );
        for (ti, t) in b.titles.iter().enumerate() {
            let leaf_delay = 2.8 + ti as f32 * 0.15;
            let _ = write!(
                html,
                "        <li class=\"leaf\" style=\"--d:{ld:.2}s\"><input type=\"checkbox\" id=\"m{n}\"><label class=\"card\" for=\"m{n}\">\n          \
                 <span class=\"num\">{n}</span><span class=\"title\">{title}</span>\n          \
                 <span class=\"meta\">{year} · {kind} {tag}</span>\n          \
                 <span class=\"why\">{why}</span></label></li>\n",
                ld = leaf_delay,
                n = t.num,
                title = esc(&t.title),
                year = esc(&t.year),
                kind = esc(&t.kind),
                tag = t.priority.tag(),
                why = esc(&t.why),
            );
        }
        html.push_str("      </ul>\n    </li>\n\n");
    }
    html
}

fn build() -> Result<(String, usize, usize), String> {
    let raw = fs::read_to_string(DATA).map_err(|e| format!("can't read {DATA}: {e}"))?;
    let data: Data = toml::from_str(&raw).map_err(|e| format!("{DATA} has an error:\n{e}"))?;
    validate(&data).map_err(|e| format!("{DATA} needs fixing:\n  • {e}"))?;

    let template = fs::read_to_string(TEMPLATE).map_err(|e| format!("can't read {TEMPLATE}: {e}"))?;
    let total: usize = data.branches.iter().map(|b| b.titles.len()).sum();

    let page = template
        .replace("{{GENERATED_NOTE}}", "Generated by the Rust builder from data/titles.toml. Do not edit by hand; run `cargo run --release`.")
        .replace("{{EVENT_NAME}}", &esc(&data.event.name))
        .replace("{{EVENT_DATES}}", &esc(&data.event.dates))
        .replace("{{RELEASE}}", &esc(&data.event.release))
        .replace("{{TOTAL}}", &total.to_string())
        .replace("{{BRANCHES}}", &render_branches(&data));

    if page.contains("{{") {
        return Err(format!("{TEMPLATE} still has an unknown {{{{placeholder}}}}"));
    }
    Ok((page, data.branches.len(), total))
}

fn main() {
    let check = env::args().any(|a| a == "--check");
    match build() {
        Ok((page, branches, total)) => {
            if check {
                let current = fs::read_to_string(OUTPUT).unwrap_or_default();
                if current != page {
                    eprintln!("✗ {OUTPUT} is out of date. Run `cargo run --release` and commit the result.");
                    process::exit(1);
                }
                println!("✓ {OUTPUT} is up to date ({branches} branches, {total} titles)");
            } else if let Err(e) = fs::write(OUTPUT, page) {
                eprintln!("✗ can't write {OUTPUT}: {e}");
                process::exit(1);
            } else {
                println!("✓ Built {OUTPUT}: {branches} branches, {total} titles");
            }
        }
        Err(e) => {
            eprintln!("✗ {e}");
            process::exit(1);
        }
    }
}
