use std::path::Path;

/// `512 B`, `1.2 KB`, `380 KB`, `2.8 MB`.
pub fn file_size(bytes: u64) -> String {
    if bytes < 1024 {
        format!("{bytes} B")
    } else if bytes < 1_048_576 {
        let kilobytes = bytes as f64 / 1024.0;

        if bytes < 10_240 {
            format!("{kilobytes:.1} KB")
        } else {
            format!("{kilobytes:.0} KB")
        }
    } else {
        format!("{:.1} MB", bytes as f64 / 1_048_576.0)
    }
}

/// Returns the type of a file by its extension, for the common ones. The system gives no type to a
/// path.
pub fn mime_type(name: &str) -> Option<&'static str> {
    let extension = Path::new(name).extension()?.to_str()?.to_lowercase();

    Some(match extension.as_str() {
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "svg" => "image/svg+xml",
        "bmp" => "image/bmp",
        "pdf" => "application/pdf",
        "json" => "application/json",
        "zip" => "application/zip",
        "txt" => "text/plain",
        "csv" => "text/csv",
        "html" => "text/html",
        "doc" => "application/msword",
        "docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "xls" => "application/vnd.ms-excel",
        "xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "mp3" => "audio/mpeg",
        "wav" => "audio/wav",
        "mp4" => "video/mp4",
        "mov" => "video/quicktime",
        _ => return None,
    })
}

/// What a file field accepts: extensions (`.pdf`), types (`image/png`) and families (`image/*`).
/// No rules, or `*`, accept everything.
#[derive(Clone, Debug, Default, Eq, PartialEq)]
pub struct Accept {
    rules: Vec<String>,
}

impl Accept {
    pub fn new(rules: impl IntoIterator<Item = impl AsRef<str>>) -> Self {
        let rules = rules
            .into_iter()
            .map(|rule| rule.as_ref().trim().to_lowercase())
            .filter(|rule| !rule.is_empty() && rule != "*" && rule != "*/*")
            .collect();

        Self { rules }
    }

    /// Files with no known type only match extension rules.
    pub fn allows(&self, name: &str) -> bool {
        if self.rules.is_empty() {
            return true;
        }

        let name = name.to_lowercase();
        let kind = mime_type(&name);

        self.rules.iter().any(|rule| {
            if rule.starts_with('.') {
                name.ends_with(rule.as_str())
            } else if let Some(family) = rule.strip_suffix('*') {
                kind.is_some_and(|kind| kind.starts_with(family))
            } else {
                kind == Some(rule.as_str())
            }
        })
    }
}

/// Why a file was not added.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Reject {
    Type,
    Size,
    /// A field of one file already has it.
    One,
    /// The limit of files is reached.
    Limit,
}

/// What a field takes: `limit` is the number of files it holds, `None` for any number.
pub struct Rules<'a> {
    pub accept: &'a Accept,
    pub limit: Option<usize>,
    pub max_size: Option<u64>,
}

/// The files of `incoming` that fit after the `held` ones, by their index, and the ones that do
/// not, each with the reason. A file already held, with the same name and size, is skipped
/// without a message.
pub fn admit(
    rules: &Rules,
    held: &[(String, u64)],
    incoming: &[(String, u64)],
) -> (Vec<usize>, Vec<(usize, Reject)>) {
    let mut count = held.len();
    let mut taken: Vec<&(String, u64)> = held.iter().collect();
    let (mut accepted, mut rejected) = (Vec::new(), Vec::new());

    for (index, file) in incoming.iter().enumerate() {
        if !rules.accept.allows(&file.0) {
            rejected.push((index, Reject::Type));
        } else if rules.max_size.is_some_and(|max| file.1 > max) {
            rejected.push((index, Reject::Size));
        } else if taken.contains(&file) {
            continue;
        } else if rules.limit.is_some_and(|limit| count >= limit) {
            rejected.push((
                index,
                if rules.limit == Some(1) {
                    Reject::One
                } else {
                    Reject::Limit
                },
            ));
        } else {
            accepted.push(index);
            taken.push(file);
            count += 1;
        }
    }

    (accepted, rejected)
}

#[cfg(test)]
mod tests {
    use super::{Accept, Reject, Rules, admit, file_size};

    #[test]
    fn sizes_use_bytes_kilobytes_and_megabytes() {
        assert_eq!(file_size(512), "512 B");
        assert_eq!(file_size(1228), "1.2 KB");
        assert_eq!(file_size(380 * 1024), "380 KB");
        assert_eq!(file_size(2_936_012), "2.8 MB");
        assert_eq!(file_size(2 * 1_048_576), "2.0 MB");
    }

    #[test]
    fn extensions_match_the_name_without_case() {
        let accept = Accept::new([".svg", ".PDF"]);

        assert!(accept.allows("logo.SVG"));
        assert!(accept.allows("contract.pdf"));
        assert!(!accept.allows("photo.png"));
        assert!(!accept.allows("pdf"));
    }

    #[test]
    fn families_and_types_match_the_type_of_the_extension() {
        let images = Accept::new(["image/*"]);

        assert!(images.allows("a.png"));
        assert!(images.allows("a.JPG"));
        assert!(!images.allows("a.pdf"));
        assert!(!images.allows("a.unknown"));
        assert!(Accept::new(["application/pdf"]).allows("a.pdf"));
        assert!(!Accept::new(["application/pdf"]).allows("a.png"));
    }

    #[test]
    fn no_rules_or_a_wildcard_accept_every_file() {
        assert!(Accept::default().allows("anything.xyz"));
        assert!(Accept::new(["*"]).allows("anything.xyz"));
        assert!(Accept::new(["*/*", " "]).allows("anything"));
    }

    fn file(name: &str, size: u64) -> (String, u64) {
        (name.to_string(), size)
    }

    #[test]
    fn files_are_rejected_for_type_size_and_the_limit_in_that_order() {
        let accept = Accept::new([".pdf"]);
        let rules = Rules {
            accept: &accept,
            limit: Some(2),
            max_size: Some(100),
        };
        let incoming = [
            file("a.png", 1),
            file("b.pdf", 500),
            file("c.pdf", 10),
            file("d.pdf", 10),
            file("e.pdf", 10),
        ];
        let (accepted, rejected) = admit(&rules, &[], &incoming);

        assert_eq!(accepted, [2, 3]);
        assert_eq!(
            rejected,
            [(0, Reject::Type), (1, Reject::Size), (4, Reject::Limit)]
        );
    }

    #[test]
    fn a_field_of_one_file_says_so_and_a_repeated_file_is_skipped() {
        let accept = Accept::default();
        let one = Rules {
            accept: &accept,
            limit: Some(1),
            max_size: None,
        };
        let held = [file("a.txt", 5)];

        assert_eq!(
            admit(&one, &held, &[file("b.txt", 5)]),
            (vec![], vec![(0, Reject::One)])
        );

        let many = Rules {
            accept: &accept,
            limit: None,
            max_size: None,
        };

        assert_eq!(
            admit(&many, &held, &[file("a.txt", 5), file("a.txt", 6)]),
            (vec![1], vec![])
        );
    }
}
