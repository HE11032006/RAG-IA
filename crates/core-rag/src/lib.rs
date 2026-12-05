//! Core local-RAG domain types and Phase 1 text processing.

pub mod chunk;
pub mod error;
pub mod pdf;

pub use chunk::{chunk_page, ChunkConfig, ChunkDraft};
pub use error::CoreError;
pub use pdf::{ExtractedPage, PageNumber, PdfBackend};
