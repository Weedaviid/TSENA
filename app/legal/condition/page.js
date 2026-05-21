export default function LegalConditionPage() {
	return (
		<main className="page">
			<div className="container">
				<div className="glass card-pad" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
					<h1 className="page-title">Mentions légales</h1>

					<section>
						<h2 className="section-title">Éditeur du site</h2>
						<div style={{ minHeight: "80px" }} />
					</section>

					<section>
						<h2 className="section-title">Hébergement</h2>
						<div style={{ minHeight: "80px" }} />
					</section>

					<section>
						<h2 className="section-title">Propriété intellectuelle</h2>
						<div style={{ minHeight: "80px" }} />
					</section>

					<section>
						<h2 className="section-title">Contact</h2>
						<div style={{ minHeight: "80px" }} />
					</section>
				</div>
			</div>
		</main>
	);
}
