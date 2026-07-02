// @MX:NOTE Step104 source traceability marker for TRUST 5.
export class ConnectorLayer {
	#root;

	constructor({ root }) {
		this.#root = root;
	}

	renderConnections(connections, tokenElements) {
		this.clear();

		if (!this.#root || connections.length === 0) {
			return;
		}

		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("class", "connector-layer");
		svg.setAttribute("aria-hidden", "true");
		svg.setAttribute("focusable", "false");
		this.#root.append(svg);

		const rootRect = this.#root.getBoundingClientRect();

		for (const connection of connections) {
			const source = tokenElements.get(connection.sourceId);
			const target = tokenElements.get(connection.targetId);
			if (!source || !target) {
				continue;
			}
			const sourceRect = source.getBoundingClientRect();
			const targetRect = target.getBoundingClientRect();
			const line = document.createElementNS(
				"http://www.w3.org/2000/svg",
				"line",
			);
			line.setAttribute(
				"x1",
				String(sourceRect.left - rootRect.left + sourceRect.width / 2),
			);
			line.setAttribute(
				"y1",
				String(sourceRect.top - rootRect.top + sourceRect.height / 2),
			);
			line.setAttribute(
				"x2",
				String(targetRect.left - rootRect.left + targetRect.width / 2),
			);
			line.setAttribute(
				"y2",
				String(targetRect.top - rootRect.top + targetRect.height / 2),
			);
			line.setAttribute("class", "connector-line");
			svg.append(line);
		}
	}

	clear() {
		this.#root?.querySelector(".connector-layer")?.remove();
	}
}
