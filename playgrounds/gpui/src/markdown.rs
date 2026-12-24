//! A full page as Markdown, for the "Copy page" button.

use crate::docs::{ApiPart, Doc};

/// The page of a component with its GPUI code and API.
pub fn page(label: &str, doc: &Doc) -> String {
    let mut parts = vec![format!("# {label}"), doc.summary.to_string()];

    if !doc.instead.is_empty() {
        let items = doc.instead.iter().map(|(name, text)| format!("{name}: {text}"));

        parts.push("## Consider instead".to_string());
        parts.push(list(items));
    }

    parts.push("## Examples".to_string());

    for example in doc.examples {
        parts.push(format!("### {}", example.title));
        parts.push(example.text.to_string());
        parts.push(rust(example.rust));
    }

    if let Some(anatomy) = doc.anatomy {
        parts.push("## Anatomy".to_string());
        parts.push(rust(anatomy));
    }

    if !doc.api.is_empty() {
        parts.push("## API".to_string());
        parts.extend(doc.api.iter().flat_map(api));
    }

    if !doc.keyboard.is_empty() {
        let items = doc
            .keyboard
            .iter()
            .map(|row| format!("{}: {}", row.keys.join(", "), row.text));

        parts.push("## Keyboard".to_string());
        parts.push(list(items));
    }

    if !doc.mouse.is_empty() {
        let items = doc.mouse.iter().map(|row| {
            let target = if row.target.is_empty() {
                String::new()
            } else {
                format!(" ({})", row.target)
            };

            format!("{}{target}: {}", row.gesture.join(", "), row.text)
        });

        parts.push("## Mouse".to_string());
        parts.push(list(items));
    }

    parts.push("## Do".to_string());
    parts.push(list(doc.dos.iter().map(ToString::to_string)));
    parts.push("## Don't".to_string());
    parts.push(list(doc.donts.iter().map(ToString::to_string)));

    parts.join("\n\n") + "\n"
}

fn api(part: &ApiPart) -> Vec<String> {
    let mut blocks = vec![format!("### {}", part.name)];

    if !part.note.is_empty() {
        blocks.push(part.note.to_string());
    }

    let rows = part.rows.iter().map(|row| {
        let default = row.default.map(|value| format!("`{}`", cell(value))).unwrap_or_default();

        format!(
            "| `{}` | `{}` | {default} | {} |",
            cell(row.name),
            cell(&row.types.join(" | ")),
            cell(row.text)
        )
    });
    let head = [
        "| Method | Type | Default | Description |".to_string(),
        "| --- | --- | --- | --- |".to_string(),
    ];

    blocks.push(head.into_iter().chain(rows).collect::<Vec<_>>().join("\n"));

    blocks
}

/// A bar would end the cell of a table.
fn cell(text: &str) -> String {
    text.replace('|', "\\|")
}

fn list(items: impl Iterator<Item = String>) -> String {
    items.map(|item| format!("- {item}")).collect::<Vec<_>>().join("\n")
}

fn rust(code: &str) -> String {
    format!("```rust\n{}\n```", code.trim_end())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::docs;

    #[test]
    fn a_page_has_its_examples_and_its_api() {
        let text = page("Button", docs::find("button").expect("a page"));

        assert!(text.starts_with("# Button\n\n"));
        assert!(text.contains("### Loading\n"));
        assert!(text.contains("```rust\n"));
        assert!(text.contains("| `disabled` |"));
        assert!(text.contains("## Don't\n"));
    }
}
