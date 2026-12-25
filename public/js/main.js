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

  // 3. Direct Project Inquiry Form (/consultancy)
  const contactForm = document.getElementById("contact-form");
  const feedbackEl = document.getElementById("contact-feedback");

  if (contactForm && feedbackEl) {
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
        // Graceful static fallback to mailto if hosted as static HTML without Node runtime
        const subject = encodeURIComponent(`Portfolio Inquiry from ${payload.name}`);
        const body = encodeURIComponent(`${payload.message}\n\n— ${payload.name} (${payload.email})`);
        window.location.href = `mailto:arviansyahekapk@gmail.com?subject=${subject}&body=${body}`;
        feedbackEl.textContent = "Opening your email client...";
      }
    });
  }
})();
