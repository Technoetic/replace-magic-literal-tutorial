class FakeElement {
	constructor(tagName, namespaceURI = null) {
		this.tagName = tagName.toUpperCase();
		this.namespaceURI = namespaceURI;
		this.children = [];
		this.parentNode = null;
		this.attributes = new Map();
		this.dataset = {};
		this.className = "";
		this.id = "";
		this.textContent = "";
		this.listeners = new Map();
		this.rect = { left: 0, top: 0, width: 0, height: 0 };
	}

	append(...children) {
		for (const child of children.flat()) {
			if (!child) {
				continue;
			}
			child.parentNode = this;
			this.children.push(child);
		}
	}

	replaceChildren(...children) {
		for (const child of this.children) {
			child.parentNode = null;
		}
		this.children = [];
		this.append(...children);
	}

	setAttribute(name, value) {
		const stringValue = String(value);
		this.attributes.set(name, stringValue);
		if (name === "class") {
			this.className = stringValue;
		}
		if (name === "id") {
			this.id = stringValue;
		}
		if (name.startsWith("data-")) {
			this.dataset[toDatasetKey(name)] = stringValue;
		}
	}

	getAttribute(name) {
		return this.attributes.get(name) ?? null;
	}

	addEventListener(type, listener, options = {}) {
		const listeners = this.listeners.get(type) ?? new Set();
		listeners.add(listener);
		this.listeners.set(type, listeners);
		options.signal?.addEventListener(
			"abort",
			() => listeners.delete(listener),
			{
				once: true,
			},
		);
	}

	dispatchEvent(event) {
		for (const listener of this.listeners.get(event.type) ?? []) {
			listener(event);
		}
	}

	contains(target) {
		if (target === this) {
			return true;
		}
		return this.children.some((child) => child.contains?.(target));
	}

	closest(selector) {
		let cursor = this;
		while (cursor) {
			if (matches(cursor, selector)) {
				return cursor;
			}
			cursor = cursor.parentNode;
		}
		return null;
	}

	querySelector(selector) {
		return this.querySelectorAll(selector)[0] ?? null;
	}

	querySelectorAll(selector) {
		const found = [];
		const visit = (node) => {
			if (matches(node, selector)) {
				found.push(node);
			}
			for (const child of node.children ?? []) {
				visit(child);
			}
		};
		for (const child of this.children) {
			visit(child);
		}
		return found;
	}

	remove() {
		if (!this.parentNode) {
			return;
		}
		this.parentNode.children = this.parentNode.children.filter(
			(child) => child !== this,
		);
		this.parentNode = null;
	}

	getBoundingClientRect() {
		return this.rect;
	}
}

export function installFakeDocument() {
	const previousDocument = globalThis.document;
	globalThis.document = {
		createElement: (tagName) => new FakeElement(tagName),
		createElementNS: (namespaceURI, tagName) =>
			new FakeElement(tagName, namespaceURI),
	};
	return () => {
		if (previousDocument === undefined) {
			delete globalThis.document;
			return;
		}
		globalThis.document = previousDocument;
	};
}

export function createFakeElement(tagName = "div") {
	return new FakeElement(tagName);
}

function matches(element, selector) {
	if (!element) {
		return false;
	}
	if (selector.startsWith(".")) {
		return element.className.split(/\s+/).includes(selector.slice(1));
	}
	if (selector.startsWith("[") && selector.endsWith("]")) {
		const attribute = selector.slice(1, -1);
		return element.attributes.has(attribute);
	}
	return element.tagName.toLowerCase() === selector.toLowerCase();
}

function toDatasetKey(attributeName) {
	return attributeName
		.slice(5)
		.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}
