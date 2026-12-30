# Newsletter ("Worth your inbox")

Removed from every page on 30 December 2026 at Stuart's request. The box was too
big and LinkedIn is the main driver for now. Nothing was changed in beehiiv, and
the newsletter itself still exists there.

## What was removed
- The green "Worth your inbox" box (homepage, About, Builds, Work, Writing,
  manifesto, the post template and the WorkIQ post).
- The "Newsletter" link in the footer.
- The beehiiv script in each page's head.
- The "Follow" button in the menu used to jump to the newsletter box. It now
  opens LinkedIn.

## To bring it back
1. In beehiiv, switch the form to the slim email-only version first.
2. Put this script back in the page head:

   `<script async src="https://subscribe-forms.beehiiv.com/embed.js"></script>`

3. Paste the block below where the box should sit. The styles for
   `.newsletter-card` and `.beehiiv-embed` are still in `assets/css/style.css`
   (the form height is set there: lower it to about 60px for the slim form).

```html
  <!-- ── Newsletter CTA ────────────────────────────────────────────── -->
  <section class="py-5">
    <div class="container">
      <div class="row">
        <div class="col-lg-8 mx-auto">
          <div class="newsletter-card reveal">
            <p class="section-eyebrow mb-2">Stay in the loop</p>
            <h2 class="h4 mb-2">Worth your inbox.</h2>
            <p class="mb-4">
              Join my newsletter where I share what's working, what isn't, and what I'm learning as a Consultant.
            </p>
            <iframe
              src="https://subscribe-forms.beehiiv.com/2f583995-5d62-4840-92ea-6232dabb354f"
              class="beehiiv-embed"
              data-test-id="beehiiv-embed"
              frameborder="0"
              scrolling="no"
              style="width:100%; height:434px; margin:0; border-radius:10px !important; background-color:transparent; box-shadow:0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); max-width:100%;"></iframe>
          </div>
        </div>
      </div>
    </div>
  </section>
```
