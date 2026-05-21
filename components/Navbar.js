"use client";

import Link from "next/link";
import { useAuthSession } from "../hooks/useAuthSession";

export default function Navbar({ cartCount = 0 }) {
	const { isAuthenticated } = useAuthSession();

	return (
		<header className="topbar">
			<div className="container topbar-inner">
				<Link href="/" className="brand">
					Tsena
				</Link>
				<div className="top-actions">
					<Link href="/sell" className="icon-btn" title="Mivarotra">
						<i className="fas fa-tag" />
					</Link>
					<Link href="/cart" className="icon-btn" title="Harona" data-count={cartCount > 0 ? cartCount : undefined}>
						<i className="fas fa-cart-shopping" />
					</Link>
					<Link href={isAuthenticated ? "/account" : "/login"} className="icon-btn" title={isAuthenticated ? "Kaonty" : "Hiditra"}>
						<i className={`fas ${isAuthenticated ? "fa-user" : "fa-right-to-bracket"}`} />
					</Link>
				</div>
			</div>
		</header>
	);
}