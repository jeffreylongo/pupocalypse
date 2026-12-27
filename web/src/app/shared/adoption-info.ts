import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-adoption-info',
  standalone: true,
  template: `
    <section class="adoption-info">
      <h3>Before You Adopt</h3>
      <ul class="checklist">
        <li>
          <span class="icon">🏠</span>
          <div>
            <strong>Home Environment</strong>
            <p>Ensure your living situation allows pets and you have enough space for a dog.</p>
          </div>
        </li>
        <li>
          <span class="icon">⏰</span>
          <div>
            <strong>Time Commitment</strong>
            <p>Dogs need daily exercise, training, feeding, and companionship.</p>
          </div>
        </li>
        <li>
          <span class="icon">💰</span>
          <div>
            <strong>Financial Readiness</strong>
            <p>Budget for food, vet care, supplies, and unexpected medical expenses.</p>
          </div>
        </li>
        <li>
          <span class="icon">👨‍👩‍👧</span>
          <div>
            <strong>Family Agreement</strong>
            <p>Make sure everyone in your household is on board and ready for a new pet.</p>
          </div>
        </li>
      </ul>
      
      <div class="next-steps">
        <h4>Next Steps</h4>
        <ol>
          <li>Contact the rescue organization using the link above</li>
          <li>Complete their adoption application</li>
          <li>Schedule a meet-and-greet with {{ dogName }}</li>
          <li>If approved, prepare your home and bring {{ dogName }} home!</li>
        </ol>
      </div>
    </section>
  `,
  styles: `
    .adoption-info {
      margin-top: 32px;
      padding: 24px;
      background: rgba(57, 255, 20, 0.04);
      border: 1px solid rgba(57, 255, 20, 0.15);
      border-radius: 16px;
    }
    h3 {
      margin: 0 0 20px;
      color: var(--neon-green);
      font-size: 22px;
    }
    .checklist {
      list-style: none;
      padding: 0;
      margin: 0 0 24px;
      display: grid;
      gap: 16px;
    }
    .checklist li {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .icon {
      font-size: 24px;
      flex-shrink: 0;
      width: 36px;
      text-align: center;
    }
    .checklist strong {
      display: block;
      color: #f0f0f0;
      margin-bottom: 4px;
    }
    .checklist p {
      margin: 0;
      color: #aaa;
      font-size: 14px;
      line-height: 1.5;
    }
    .next-steps {
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    h4 {
      margin: 0 0 12px;
      color: #d6c8ff;
      font-size: 16px;
    }
    ol {
      margin: 0;
      padding-left: 20px;
      color: #ccc;
      line-height: 1.8;
    }
    ol li::marker {
      color: var(--neon-purple);
    }
  `,
})
export class AdoptionInfoComponent {
  @Input({ required: true }) dogName = '';
}
