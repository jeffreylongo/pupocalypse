import { Component } from '@angular/core';

@Component({
  selector: 'app-mock-data-banner',
  standalone: true,
  template: `
    <aside class="mock-banner" role="status" aria-live="polite">
      <span class="icon">🐕</span>
      <div class="content">
        <strong>Sample Listings</strong>
        <p>We're connecting to live shelter data. The dogs shown here are sample previews — real adoptable dogs are on the way!</p>
      </div>
    </aside>
  `,
  styles: `
    .mock-banner {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 18px;
      margin-bottom: 20px;
      background: linear-gradient(135deg, rgba(57, 255, 20, 0.08), rgba(176, 38, 255, 0.08));
      border: 1px solid rgba(57, 255, 20, 0.25);
      border-radius: 12px;
      color: #e8e8e8;
    }
    .icon {
      font-size: 1.5rem;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .content {
      flex: 1;
    }
    .content strong {
      display: block;
      color: var(--neon-green, #39FF14);
      margin-bottom: 4px;
    }
    .content p {
      margin: 0;
      font-size: 0.95rem;
      line-height: 1.4;
      color: #d6c8ff;
    }
  `,
})
export class MockDataBannerComponent {}
