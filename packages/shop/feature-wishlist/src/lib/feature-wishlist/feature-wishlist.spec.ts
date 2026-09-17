import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeatureWishlist } from './feature-wishlist';

describe('FeatureWishlist', () => {
  let component: FeatureWishlist;
  let fixture: ComponentFixture<FeatureWishlist>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeatureWishlist],
    }).compileComponents();

    fixture = TestBed.createComponent(FeatureWishlist);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
