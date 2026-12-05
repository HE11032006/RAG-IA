//! Error types exposed by `core-rag`.

use thiserror::Error;

/// A recoverable error raised by the local RAG core.
#[derive(Debug, Error)]
pub enum CoreError {
    /// A page number was zero, although PDF pages are numbered from one.
    #[error("page numbers start at one")]
    InvalidPageNumber,
    /// A caller supplied an invalid chunking configuration.
    #[error("invalid chunk configuration: {0}")]
    InvalidChunkConfig(&'static str),
    /// A PDF backend could not complete an operation.
    #[error("pdf backend error: {0}")]
    PdfBackend(String),
}
