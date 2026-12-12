import bookCreditsData from "./data/book-credits.json";

type BookCredit = {
  id: string;
  title: string;
  author: string;
  edition?: string;
  publisher?: string;
  license?: string;
  licenseUrl?: string;
  note?: string;
};

const data = bookCreditsData as {
  batch: string;
  note: string;
  credits: BookCredit[];
};

export default function BookCredits() {
  return (
    <section id="book-introduction" className="book-credits-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">BOOK INTRODUCTION</span>
          <h2>Book credits &amp; acknowledgements</h2>
          <p>First uploaded batch · authors, editions and publishers acknowledged from the supplied front matter.</p>
        </div>
        <span className="result-count">{data.credits.length} credits</span>
      </div>
      <div className="book-credits-grid">
        {data.credits.map((book) => (
          <article className="book-credit-card" key={book.id}>
            <div>
              <span className="book-credit-author">{book.author}</span>
              <h3>{book.title}</h3>
              <div className="book-credit-edition">
                {[book.edition, book.publisher].filter(Boolean).join(" · ") || "Publication details not fully verified"}
              </div>
              {book.note && <p>{book.note}</p>}
            </div>
            <div className="book-credit-status">
              {book.license && book.licenseUrl ? (
                <span className="book-credit-license">
                  Open licence: <a href={book.licenseUrl} target="_blank" rel="noreferrer">{book.license}</a>
                </span>
              ) : (
                "Credit recorded · the site is intended for private use"
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="book-credits-note">{data.note} Credits acknowledge authors and publishers; they do not imply endorsement. This is a credits list, not a claim that every PDF has been transferred into the website build.</p>
    </section>
  );
}
