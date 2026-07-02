// @MX:NOTE Step104 source traceability marker for TRUST 5.
const iconGlyphs = new Map([
	["coin", "₩"],
	["ring", "%"],
	["route", "↗"],
	["tag", "T"],
	["bell", "!"],
	["stack", "≡"],
	["wave", "~"],
	["pin", "⌂"],
	["circle", "○"],
	["star", "★"],
	["bar", "▮"],
	["loop", "↻"],
]);

const statusText = {
	named: "이름을 얻음",
	exception: "그대로 두기",
	wrong: "다시 살피기",
	selected: "선택됨",
	unknown: "뜻이 흐림",
};

export class ElementFactory {
	element(tagName, options = {}, children = []) {
		const element = document.createElement(tagName);
		if (options.className) {
			element.className = options.className;
		}
		if (options.id) {
			element.id = options.id;
		}
		if (Object.hasOwn(options, "text")) {
			element.textContent = options.text;
		}
		for (const [name, value] of Object.entries(options.attributes ?? {})) {
			element.setAttribute(name, value);
		}
		if (Array.isArray(children)) {
			element.append(...children);
		}
		return element;
	}

	button({ className, text, action, dataset = {}, attributes = {} }) {
		const button = this.element("button", {
			className,
			text,
			attributes: {
				type: "button",
				"data-action": action,
				...attributes,
			},
		});
		for (const [key, value] of Object.entries(dataset)) {
			button.dataset[key] = value;
		}
		return button;
	}

	classes(...values) {
		return values.filter(Boolean).join(" ");
	}

	iconGlyph(name) {
		return iconGlyphs.get(name) ?? "•";
	}

	statusText(status) {
		return statusText[status] ?? "뜻이 흐림";
	}
}
