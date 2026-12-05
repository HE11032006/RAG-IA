//! Deterministic, page-preserving text chunking.

use crate::{CoreError, PageNumber};

/// Settings controlling page-local chunking.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ChunkConfig {
    /// Target number of whitespace-delimited words in each chunk.
    pub target_words: usize,
    /// Number of words repeated from the previous chunk.
    pub overlap_words: usize,
}

impl ChunkConfig {
    /// Validates and creates chunking settings.
    ///
    /// # Errors
    ///
    /// Returns [`CoreError::InvalidChunkConfig`] when the target is zero or the overlap is not smaller than it.
    pub fn new(target_words: usize, overlap_words: usize) -> Result<Self, CoreError> {
        if target_words == 0 {
            return Err(CoreError::InvalidChunkConfig("target_words must be greater than zero"));
        }
        if overlap_words >= target_words {
            return Err(CoreError::InvalidChunkConfig("overlap_words must be smaller than target_words"));
        }
        Ok(Self { target_words, overlap_words })
    }
}

/// A chunk ready to persist, retaining its source page.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ChunkDraft {
    /// Page from which the chunk was created.
    pub page_no: PageNumber,
    /// Stable order among chunks created from that page.
    pub ordinal: u32,
    /// Normalized chunk text.
    pub text: String,
}

/// Splits one page into overlapping, whitespace-normalized chunks.
#[must_use]
pub fn chunk_page(page_no: PageNumber, text: &str, config: ChunkConfig) -> Vec<ChunkDraft> {
    let words: Vec<&str> = text.split_whitespace().collect();
    if words.is_empty() {
        return Vec::new();
    }

    let step = config.target_words - config.overlap_words;
    let mut chunks = Vec::with_capacity(words.len().div_ceil(step));
    let mut start = 0;

    while start < words.len() {
        let end = (start + config.target_words).min(words.len());
        chunks.push(ChunkDraft {
            page_no,
            ordinal: u32::try_from(chunks.len()).unwrap_or(u32::MAX),
            text: words[start..end].join(" "),
        });
        if end == words.len() {
            break;
        }
        start += step;
    }

    chunks
}

#[cfg(test)]
mod tests {
    use super::*;

    fn page() -> PageNumber {
        PageNumber::new(1).expect("test page number is non-zero")
    }

    #[test]
    fn preserves_page_and_overlap() {
        let config = ChunkConfig::new(3, 1).expect("valid chunk config");
        let chunks = chunk_page(page(), "un deux trois quatre cinq", config);

        assert_eq!(chunks.len(), 2);
        assert_eq!(chunks[0].text, "un deux trois");
        assert_eq!(chunks[1].text, "trois quatre cinq");
        assert!(chunks.iter().all(|chunk| chunk.page_no == page()));
    }
}
