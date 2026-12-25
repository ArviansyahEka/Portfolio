/**
 * Client-side interactions for Arviansyah's Editorial Portfolio:
 * 1. Blog topic filter (/blog)
 * 2. Copy raw Markdown content button (/blog/:slug)
 * 3. Direct inquiry form submission (/consultancy -> POST /api/contact with mailto fallback)
 */
(function () {
  // 1. Blog Topic Filter
  const topicButtons = Array.from(document.querySelectorAll(".topic-pill[data-topic]"));
  const postItems = Array.from(document.querySelectorAll(".blog-list-item[data-tags]"));

  if (topicButtons.length && postItems.length) {
    let activeTopic = null;

    topicButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const clickedTopic = btn.getAttribute("data-topic");
        activeTopic = activeTopic === clickedTopic ? null : clickedTopic;

        topicButtons.forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-topic") === activeTopic);
        });

        postItems.forEach((item) => {
          if (!activeTopic) {
            item.hidden = false;
            return;
          }
          const tags = (item.getAttribute("data-tags") || "").split(",");
          item.hidden = !tags.includes(activeTopic);
        });
      });
    });
  }

  // 2. Copy Raw Markdown Content on Blog Post Page
  const copyBtn = document.getElementById("copy-markdown-btn");
  const rawSource = document.getElementById("raw-markdown-source");

  if (copyBtn && rawSource) {
    copyBtn.addEventListener("click", async () => {
      const defaultLabel = copyBtn.getAttribute("data-default-label") || "Copy content";
      const copiedLabel = copyBtn.getAttribute("data-copied-label") || "Copied!";

      try {
        await navigator.clipboard.writeText(rawSource.value);
      } catch {
        rawSource.classList.remove("sr-only");
        rawSource.select();
        document.execCommand("copy");
        rawSource.classList.add("sr-only");
      }

      copyBtn.textContent = copiedLabel;
      setTimeout(() => {
        copyBtn.textContent = defaultLabel;
      }, 2000);
    });
  }

  // 3. Direct Project Inquiry Form (/consultancy & Inspector Modal)
  function bindContactForm(root = document) {
    const contactForm = root.querySelector("#contact-form");
    const feedbackEl = root.querySelector("#contact-feedback");
    if (!contactForm || !feedbackEl || contactForm.dataset.bound === "true") return;
    contactForm.dataset.bound = "true";

    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const payload = {
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        message: String(formData.get("message") || "").trim()
      };

      if (!payload.name || !payload.email || !payload.message) {
        feedbackEl.textContent = "Please complete all fields.";
        return;
      }

      feedbackEl.textContent = "Sending...";

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          feedbackEl.textContent = data.message || "Message sent.";
          contactForm.reset();
          return;
        }
        feedbackEl.textContent = data.error || "Unable to send right now.";
      } catch {
        const subject = encodeURIComponent(`Portfolio Inquiry from ${payload.name}`);
        const body = encodeURIComponent(`${payload.message}\n\n— ${payload.name} (${payload.email})`);
        window.location.href = `mailto:arviansyahekapk@gmail.com?subject=${subject}&body=${body}`;
        feedbackEl.textContent = "Opening your email client...";
      }
    });
  }

  bindContactForm(document);
  window.__bindPortfolioContactForm = bindContactForm;

  // 4. Streamer Donation Overlays Live Interactive Simulator & Code Copy
  const overlayPairs = [
    { frame: document.getElementById("overlay-frame-1"), raw: document.getElementById("overlay-raw-1") },
    { frame: document.getElementById("overlay-frame-2"), raw: document.getElementById("overlay-raw-2") },
    { frame: document.getElementById("overlay-frame-3"), raw: document.getElementById("overlay-raw-3") },
    { frame: document.getElementById("overlay-frame-4"), raw: document.getElementById("overlay-raw-4") }
  ].filter((p) => p.frame && p.raw);

  if (overlayPairs.length) {
    const amountInput = document.getElementById("sim-amount");
    const nameInput = document.getElementById("sim-name");
    const msgInput = document.getElementById("sim-message");
    const replayBtn = document.getElementById("overlay-replay-btn");

    const avatarSvgData =
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#d97757"/><text x="40" y="51" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#fff">A</text></svg>'
      );

    function safeVal(str, fallback) {
      const v = String(str || "").trim() || fallback;
      return v
        .replace(/\\/g, "")
        .replace(/"/g, "'")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\r?\n/g, " ");
    }

    function hydrateTemplate(templateStr) {
      const now = new Date();
      const stamp = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
      const map = {
        "{{formattedAmount}}": safeVal(amountInput && amountInput.value, "Rp 50.000"),
        "{{gifterName}}": safeVal(nameInput && nameInput.value, "Standingmendoan"),
        "{{message}}": safeVal(msgInput && msgInput.value, "Semangat terus live stream malam ini!"),
        "{{gifterPicture}}": avatarSvgData,
        "{{isGifterVerified}}": "true",
        "{{gifterBadges}}": "",
        "{{timestamp}}": stamp,
        "{{showTimestamp}}": "true"
      };

      let out = templateStr;
      Object.keys(map).forEach((token) => {
        out = out.split(token).join(map[token]);
      });
      return out;
    }

    function fitIframe(iframe) {
      try {
        const doc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
        if (!doc || !doc.body) return;
        const rootChild = doc.body.firstElementChild;
        const h = rootChild
          ? Math.ceil(rootChild.getBoundingClientRect().height)
          : Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight);
        if (h > 40) {
          iframe.style.height = h + 24 + "px";
        }
      } catch {}
    }

    function renderOverlays() {
      overlayPairs.forEach(({ frame, raw }) => {
        frame.onload = () => {
          fitIframe(frame);
          setTimeout(() => fitIframe(frame), 450);
          setTimeout(() => fitIframe(frame), 1100);
          setTimeout(() => fitIframe(frame), 1800);
          try {
            const doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
            if (doc && doc.body && doc.body.firstElementChild && window.ResizeObserver) {
              const ro = new ResizeObserver(() => fitIframe(frame));
              ro.observe(doc.body.firstElementChild);
            }
          } catch {}
        };
        frame.srcdoc = hydrateTemplate(raw.textContent);
      });
    }

    renderOverlays();

    if (replayBtn) {
      replayBtn.addEventListener("click", renderOverlays);
    }

    let debounceTimer = null;
    [amountInput, nameInput, msgInput].forEach((inp) => {
      if (!inp) return;
      inp.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(renderOverlays, 350);
      });
    });

    window.addEventListener("resize", () => {
      overlayPairs.forEach(({ frame }) => fitIframe(frame));
    });
  }

  document.querySelectorAll(".copy-overlay-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-target");
      const codeEl = targetId ? document.getElementById(targetId) : null;
      if (!codeEl) return;
      const defaultLabel = btn.getAttribute("data-default-label") || "Copy Code";
      const copiedLabel = btn.getAttribute("data-copied-label") || "Copied!";
      try {
        await navigator.clipboard.writeText(codeEl.textContent);
        btn.textContent = copiedLabel;
        setTimeout(() => {
          btn.textContent = defaultLabel;
        }, 2000);
      } catch {}
    });
  });
})();
