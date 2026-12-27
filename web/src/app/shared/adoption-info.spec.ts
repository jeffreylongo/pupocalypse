import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AdoptionInfoComponent } from './adoption-info';

describe('AdoptionInfoComponent', () => {
  let fixture: ComponentFixture<AdoptionInfoComponent>;
  let component: AdoptionInfoComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdoptionInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AdoptionInfoComponent);
    component = fixture.componentInstance;
    component.dogName = 'Luna';
    fixture.detectChanges();
  });

  it('renders the section heading', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent).toContain('Before You Adopt');
  });

  it('shows all checklist items', () => {
    const el: HTMLElement = fixture.nativeElement;
    const items = el.querySelectorAll('.checklist li');
    expect(items.length).toBe(4);
  });

  it('displays home environment guidance', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Home Environment');
    expect(el.textContent).toContain('living situation allows pets');
  });

  it('displays time commitment guidance', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Time Commitment');
    expect(el.textContent).toContain('daily exercise');
  });

  it('displays financial readiness guidance', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Financial Readiness');
    expect(el.textContent).toContain('Budget for food');
  });

  it('displays family agreement guidance', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Family Agreement');
    expect(el.textContent).toContain('everyone in your household');
  });

  it('shows next steps section', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h4')?.textContent).toContain('Next Steps');
  });

  it('shows numbered next steps', () => {
    const el: HTMLElement = fixture.nativeElement;
    const steps = el.querySelectorAll('ol li');
    expect(steps.length).toBe(4);
  });

  it('includes dog name in next steps', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('meet-and-greet with Luna');
    expect(el.textContent).toContain('bring Luna home');
  });

  it('updates dog name when input changes', () => {
    const fresh = TestBed.createComponent(AdoptionInfoComponent);
    fresh.componentRef.setInput('dogName', 'Max');
    fresh.detectChanges();

    const el: HTMLElement = fresh.nativeElement;
    expect(el.textContent).toContain('meet-and-greet with Max');
    expect(el.textContent).toContain('bring Max home');
  });
});
