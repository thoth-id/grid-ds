use std::ops::Range;

/// Lower case without accents, one letter for one, so positions in the folded text are
/// positions in the original.
pub fn fold(text: &str) -> String {
    text.chars()
        .map(|letter| {
            let lower = letter.to_lowercase().next().unwrap_or(letter);

            match lower {
                'à' | 'á' | 'â' | 'ã' | 'ä' | 'å' | 'ā' => 'a',
                'ç' | 'ć' | 'č' => 'c',
                'è' | 'é' | 'ê' | 'ë' | 'ē' => 'e',
                'ì' | 'í' | 'î' | 'ï' | 'ī' => 'i',
                'ñ' | 'ń' => 'n',
                'ò' | 'ó' | 'ô' | 'õ' | 'ö' | 'ō' => 'o',
                'š' | 'ś' => 's',
                'ù' | 'ú' | 'û' | 'ü' | 'ū' => 'u',
                'ý' | 'ÿ' => 'y',
                'ž' | 'ź' | 'ż' => 'z',
                other => other,
            }
        })
        .collect()
}

/// Where `query` first appears in `text`, ignoring case and accents, as byte offsets of `text`.
pub fn find(text: &str, query: &str) -> Option<Range<usize>> {
    let needle: Vec<char> = fold(query.trim()).chars().collect();

    if needle.is_empty() {
        return None;
    }

    let letters: Vec<(usize, char)> = text.char_indices().collect();
    let folded: Vec<char> = fold(text).chars().collect();
    let start = folded
        .windows(needle.len())
        .position(|window| window == needle)?;
    let begin = letters.get(start)?.0;
    let end = letters
        .get(start + needle.len())
        .map_or(text.len(), |(offset, _)| *offset);

    Some(begin..end)
}

/// Whether `text` contains `query`, ignoring case and accents. An empty query matches all.
pub fn matches(text: &str, query: &str) -> bool {
    query.trim().is_empty() || find(text, query).is_some()
}

#[cfg(test)]
mod tests {
    use super::{find, fold, matches};

    #[test]
    fn folding_drops_case_and_accents_one_letter_for_one() {
        assert_eq!(fold("São Paulo"), "sao paulo");
        assert_eq!(fold("JURÍDICO"), "juridico");
        assert_eq!(fold("Operações"), "operacoes");
        assert_eq!(fold("Curitiba"), "curitiba");
        assert_eq!(fold("São").chars().count(), 3);
    }

    #[test]
    fn a_match_gives_the_byte_range_in_the_original_text() {
        assert_eq!(find("São Paulo", "sao"), Some(0..4));
        assert_eq!(find("São Paulo", "PAU"), Some(5..8));
        assert_eq!(find("Salvador", "sa"), Some(0..2));
        assert_eq!(find("Santos", "xyz"), None);
        assert_eq!(find("Jurídico", "juri"), Some(0..5));
    }

    #[test]
    fn an_empty_query_matches_everything_and_marks_nothing() {
        assert!(matches("Anything", ""));
        assert!(matches("Anything", "  "));
        assert_eq!(find("Anything", " "), None);
        assert!(!matches("Santos", "sal"));
        assert!(matches("São Luís", "sao lu"));
    }
}
