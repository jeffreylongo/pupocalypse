import { Component, Input, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-share-button',
  standalone: true,
  template: `
    <div class="share-container">
      <button class="share-btn" (click)="share()" [attr.aria-label]="'Share ' + title">
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13"/>
        </svg>
        <span>{{ copied() ? 'Link Copied!' : 'Share' }}</span>
      </button>
    </div>
  `,
  styles: `
    .share-container {
      display: inline-block;
    }
    .share-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      background: rgba(57, 255, 20, 0.1);
      border: 1px solid rgba(57, 255, 20, 0.3);
      border-radius: 24px;
      color: var(--neon-green);
      cursor: pointer;
      font-family: inherit;
      font-size: 15px;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .share-btn:hover {
      background: rgba(57, 255, 20, 0.18);
      border-color: rgba(57, 255, 20, 0.5);
    }
    .icon {
      width: 18px;
      height: 18px;
    }
  `,
})
export class ShareButtonComponent {
  @Input({ required: true }) title = '';
  @Input() url = '';

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly copied = signal(false);

  async share(): Promise<void> {
    if (!this.isBrowser) return;

    const shareUrl = this.url || window.location.href;
    const shareData = {
      title: this.title,
      text: `Check out ${this.title} on Pupocalypse!`,
      url: shareUrl,
    };

    if (navigator.share && this.canUseNativeShare()) {
      try {
        await navigator.share(shareData);
      } catch {
        this.copyToClipboard(shareUrl);
      }
    } else {
      this.copyToClipboard(shareUrl);
    }
  }

  private canUseNativeShare(): boolean {
    return typeof navigator.share === 'function' && 
           (navigator as Navigator & { canShare?: (data: ShareData) => boolean }).canShare?.({ url: 'test' }) !== false;
  }

  private async copyToClipboard(url: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(url);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2500);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 2500);
      } catch {
        console.warn('Failed to copy link');
      }
      document.body.removeChild(textArea);
    }
  }
}
