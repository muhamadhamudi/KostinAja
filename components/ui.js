export const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
export const Ms = ({ n }) => <span className="ms" aria-hidden="true">{n}</span>;
export const Chip = ({ c = 'butter', children }) => <span className={`chip ${c}`}>{children}</span>;
export const Stage = ({ src, alt, size = '' }) => <div className={`stage ${size}`}><img src={`/kocin/${src}.jpg`} alt={alt} /></div>;
export const INV = { DRAFT: ['butter', 'Draf'], ISSUED: ['sky', 'Terbit'], PARTIAL: ['lilac', 'Sebagian'], PAID: ['mint', 'Lunas'], VOID: ['peach', 'Batal'] };
export const Skel = () => <div className="grid-stats">{[1, 2, 3, 4].map(i => <div key={i} className="skel" />)}</div>;
