"use client";

import Link from "next/link";

export default function Navbar({ cartCount = 0 }) {
return (
<header className="topbar">
<div className="container topbar-inner">
<Link href="/" className="brand">
Tsena
</Link>
<div className="top-actions">
<Link href="/sell" className="icon-btn" title="Mivitre">
🛍️
</Link>
<Link href="/cart" className="icon-btn" title="Loto" data-count={cartCount > 0 ? cartCount : undefined}>
🛒
</Link>
<Link href="/account" className="icon-btn" title="Kaonty">
👤
</Link>
<Link href="/login" className="icon-btn" title="Hiditra">
🔑
</Link>
</div>
</div>
</header>
);
}