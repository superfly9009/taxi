import { popularRoutes, locationsList } from './data/routes.js';
import { fleetVehicles } from './data/fleet.js';
import { googleReviewsData } from './data/reviews.js';
import { fetchLiveGoogleReviews } from './services/googleReviewsService.js';

// STATE MANAGEMENT
let currentCurrency = 'EUR';
const currencyRates = {
  EUR: { symbol: '€', rate: 1.0 },
  USD: { symbol: '$', rate: 1.10 },
  GBP: { symbol: '£', rate: 0.85 }
};

const SPECIAL_DISCOUNT = 0.85;

let bookingState = {
  pickup: 'Ljubljana Airport (LJU)',
  dropoff: 'Ljubljana City Center',
  date: '',
  time: '12:00',
  passengers: 2,
  tripType: 'one-way',
  selectedVehicle: fleetVehicles[0],
  basePriceEUR: 35,
  finalPriceEUR: 30,
  passengerInfo: {}
};

// INITIALIZATION
document.addEventListener('DOMContentLoaded', async () => {
  initDropdowns();
  initVehicleSelectDropdown();
  renderDestinationCardsCarousel();
  renderFleetShowcase();
  await renderReferenceGoogleReviews();
  initFaqAccordion();
  initEventListeners();
  setDefaultPickupDate();
});

// POPULATE LOCATIONS DROPDOWNS
function initDropdowns() {
  const pickup = document.getElementById('pickupSelect');
  const dropoff = document.getElementById('dropoffSelect');

  if (!pickup || !dropoff) return;

  pickup.innerHTML = locationsList.map(loc => `<option value="${loc}">${loc}</option>`).join('');
  dropoff.innerHTML = locationsList.map((loc, idx) => `<option value="${loc}" ${idx === 1 ? 'selected' : ''}>${loc}</option>`).join('');
}

// POPULATE LIVE VEHICLE SELECTION DROPDOWN IN FORM
function initVehicleSelectDropdown() {
  const vSelect = document.getElementById('vehicleSelect');
  if (!vSelect) return;

  vSelect.innerHTML = fleetVehicles.map(v => `
    <option value="${v.id}">
      ${v.name} (${v.availabilityStatus} - ${v.availableUnits} Available)
    </option>
  `).join('');
}

// DEFAULT PICKUP DATE (Tomorrow)
function setDefaultPickupDate() {
  const dateInput = document.getElementById('pickupDate');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.value = tomorrow.toISOString().split('T')[0];
  }
}

// CURRENCY FORMATTER
function formatPrice(amountEUR) {
  const { symbol, rate } = currencyRates[currentCurrency];
  const converted = Math.round(amountEUR * rate);
  return `${symbol}${converted}`;
}

// RENDER OVERLAPPING DESTINATION CARDS CAROUSEL
function renderDestinationCardsCarousel() {
  const carousel = document.getElementById('destinationsCarousel');
  if (!carousel) return;

  const topRoutes = popularRoutes.slice(0, 4);

  carousel.innerHTML = topRoutes.map(route => {
    const discountedPrice = Math.round(route.priceEUR * SPECIAL_DISCOUNT);
    return `
      <div class="carousel-dest-card" data-from="${route.from}" data-to="${route.to}">
        <div class="dest-card-img-wrap">
          <img src="${route.image}" alt="${route.to}" loading="lazy">
        </div>
        <div class="dest-card-content">
          <div class="dest-card-title">
            <span>${route.from.split(' ')[0]}</span>
            <i class="fa-solid fa-arrows-rotate"></i>
            <span>${route.to}</span>
          </div>
          <span class="dest-card-price-badge">From ${formatPrice(discountedPrice)} (15% Off)</span>
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.carousel-dest-card').forEach(card => {
    card.addEventListener('click', (e) => {
      const from = e.currentTarget.getAttribute('data-from');
      const to = e.currentTarget.getAttribute('data-to');

      document.getElementById('pickupSelect').value = from;
      document.getElementById('dropoffSelect').value = to;

      document.getElementById('bookingEngine').scrollIntoView({ behavior: 'smooth' });
      triggerBookingCalculation();
    });
  });
}

// RENDER FLEET SHOWCASE WITH LIVE AVAILABILITY STATUS
function renderFleetShowcase() {
  const container = document.getElementById('fleetContainer');
  if (!container) return;

  container.innerHTML = fleetVehicles.map(vehicle => `
    <div class="fleet-card-item">
      <div class="status-badge-tag" style="background: ${vehicle.badgeColor};">
        <i class="fa-solid fa-signal"></i> ${vehicle.availabilityStatus} (${vehicle.availableUnits} Nearby)
      </div>

      <img src="${vehicle.image}" alt="${vehicle.name}" loading="lazy">
      <h3 style="font-size: 1.2rem; color: var(--text-dark); margin-bottom: 0.3rem;">${vehicle.name}</h3>
      <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.8rem;">${vehicle.vehicleModels}</p>

      <div style="background: #F1F5F9; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.85rem; font-weight: 600; margin-bottom: 1rem;">
        <span><i class="fa-solid fa-user-group"></i> Max ${vehicle.maxPassengers} passengers</span> &nbsp;|&nbsp;
        <span><i class="fa-solid fa-suitcase"></i> Max ${vehicle.maxLuggage} bags</span>
      </div>

      <ul style="list-style: none; margin-bottom: 1.5rem; font-size: 0.85rem; display: flex; flex-direction: column; gap: 0.4rem;">
        ${vehicle.features.map(f => `<li><i class="fa-solid fa-circle-check" style="color: var(--neon-green);"></i> ${f}</li>`).join('')}
      </ul>

      <button class="btn-cta-green btn-select-vehicle-fleet" style="margin-top: auto; font-size: 0.9rem; padding: 0.77rem 1rem; width: 100%; justify-content: center;" data-v-id="${vehicle.id}">
        Select ${vehicle.name}
      </button>
    </div>
  `).join('');

  document.querySelectorAll('.btn-select-vehicle-fleet').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const vId = e.currentTarget.getAttribute('data-v-id');
      document.getElementById('vehicleSelect').value = vId;
      document.getElementById('bookingEngine').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// RENDER EXACT REFERENCE GOOGLE REVIEWS WITH SPECIFIC REVIEW PERMALINKS
async function renderReferenceGoogleReviews() {
  const container = document.getElementById('refGoogleCardsGrid');
  if (!container) return;

  const liveData = await fetchLiveGoogleReviews();
  const reviewsData = liveData || googleReviewsData;
  const reviews = reviewsData.reviewsList;

  container.innerHTML = reviews.map(rev => {
    const targetLink = rev.googleLink || googleReviewsData.googleMapsUrl;
    return `
      <div class="ref-review-card">
        <div class="ref-card-author-header">
          <div class="ref-author-avatar" style="background: ${rev.avatarBg};">
            ${rev.authorAvatar}
          </div>
          <div>
            <div class="ref-author-name">${rev.authorName}</div>
            <div class="ref-relative-time">${rev.relativeTime}</div>
          </div>
        </div>

        <div class="ref-stars-row">
          ${Array.from({ length: rev.rating }).map(() => '<i class="fa-solid fa-star"></i>').join('')}
        </div>

        <p class="ref-review-text">${rev.reviewText}</p>

        <div class="ref-card-footer">
          <a href="${targetLink}" target="_blank" rel="noopener noreferrer">
            <i class="fa-brands fa-google" style="color: #4285F4; font-size: 0.95rem;"></i> View on Google
          </a>
          <a href="${targetLink}" target="_blank" rel="noopener noreferrer" style="color: var(--text-muted);">
            <i class="fa-solid fa-share-nodes"></i>
          </a>
        </div>
      </div>
    `;
  }).join('');
}

// EVENT LISTENERS
function initEventListeners() {
  const currencySelect = document.getElementById('currencySelect');
  if (currencySelect) {
    currencySelect.addEventListener('change', (e) => {
      currentCurrency = e.target.value;
      renderDestinationCardsCarousel();
    });
  }

  const btnMobileMenu = document.getElementById('btnMobileMenu');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (btnMobileMenu && mobileDrawer) {
    btnMobileMenu.addEventListener('click', () => mobileDrawer.classList.toggle('active'));
    document.querySelectorAll('.mobile-drawer-link').forEach(link => {
      link.addEventListener('click', () => mobileDrawer.classList.remove('active'));
    });
    document.getElementById('btnMobileBook')?.addEventListener('click', () => {
      mobileDrawer.classList.remove('active');
      document.getElementById('bookingEngine').scrollIntoView({ behavior: 'smooth' });
    });
  }

  document.getElementById('btnHeroBook')?.addEventListener('click', () => {
    document.getElementById('bookingEngine').scrollIntoView({ behavior: 'smooth' });
  });

  const bookingForm = document.getElementById('mainBookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      triggerBookingCalculation();
    });
  }

  const btnCloseModal = document.getElementById('btnCloseModal');
  const modalBackdrop = document.getElementById('bookingModal');
  if (btnCloseModal && modalBackdrop) {
    btnCloseModal.addEventListener('click', () => modalBackdrop.classList.remove('active'));
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) modalBackdrop.classList.remove('active');
    });
  }

  const openWhatsApp = (msg = "Hello StayTaxi! I would like to check vehicle availability and book a transfer.") => {
    const phone = "38669305778";
    window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(msg)}`, '_blank');
  };

  document.getElementById('btnNavWhatsApp')?.addEventListener('click', () => openWhatsApp());
  document.getElementById('btnFloatingWhatsApp')?.addEventListener('click', () => openWhatsApp());
  document.getElementById('btnFooterWhatsApp')?.addEventListener('click', () => openWhatsApp());
}

// CALCULATE FARE
function calculateFare(pickup, dropoff, tripType) {
  const match = popularRoutes.find(r =>
    (r.from === pickup && r.to === dropoff) ||
    (r.from === dropoff && r.to === pickup)
  );

  let baseEUR = match ? match.priceEUR : 45;

  if (tripType === 'round-trip') {
    baseEUR = Math.round(baseEUR * 2 * 0.9);
  }

  return Math.round(baseEUR * SPECIAL_DISCOUNT);
}

// TRIGGER CALCULATION & OPEN MODAL
function triggerBookingCalculation() {
  const pickup = document.getElementById('pickupSelect').value;
  const dropoff = document.getElementById('dropoffSelect').value;
  const selectedVehicleId = document.getElementById('vehicleSelect').value;
  const date = document.getElementById('pickupDate').value;
  const time = document.getElementById('pickupTime').value;
  const passengers = parseInt(document.getElementById('passengersSelect').value);

  if (pickup === dropoff) {
    alert("Pick-up and drop-off locations must be different!");
    return;
  }

  const chosenVehicle = fleetVehicles.find(v => v.id === selectedVehicleId) || fleetVehicles[0];

  bookingState.pickup = pickup;
  bookingState.dropoff = dropoff;
  bookingState.selectedVehicle = chosenVehicle;
  bookingState.date = date;
  bookingState.time = time;
  bookingState.passengers = passengers;

  const baseCalculated = calculateFare(pickup, dropoff, 'one-way');
  bookingState.basePriceEUR = baseCalculated;
  bookingState.finalPriceEUR = Math.round(baseCalculated * chosenVehicle.priceMultiplier);

  openModalStep1VehicleConfirm();
}

// MODAL STEP 1: CONFIRM VEHICLE & AVAILABILITY
function openModalStep1VehicleConfirm() {
  const modalBody = document.getElementById('modalBody');
  const modalBackdrop = document.getElementById('bookingModal');

  modalBody.innerHTML = `
    <div class="modal-booking-summary" style="background: #F8FAFC; border: 1px solid var(--border-light); border-radius: 12px; padding: 1rem 1.2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h4 style="color: var(--text-dark); font-size: 1.05rem;">${bookingState.pickup} <i class="fa-solid fa-arrow-right" style="color: var(--neon-green);"></i> ${bookingState.dropoff}</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.2rem;">
          <i class="fa-regular fa-calendar"></i> ${bookingState.date} at ${bookingState.time} &nbsp;|&nbsp; 
          <i class="fa-solid fa-users"></i> ${bookingState.passengers} Passengers &nbsp;|&nbsp; 
          <span style="color: var(--neon-green-hover); font-weight: 700;">15% Promo Applied</span>
        </p>
      </div>
      <span style="background: var(--neon-green); color: white; padding: 0.3rem 0.8rem; border-radius: 50px; font-weight: 700; font-size: 0.8rem;">Step 1 of 3</span>
    </div>

    <h4 style="margin-bottom: 1rem; color: var(--text-dark);">Vehicle Selected & Live Status</h4>

    <div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem;">
      ${fleetVehicles.map(v => {
        const vehiclePrice = Math.round(bookingState.basePriceEUR * v.priceMultiplier);
        const isSelected = bookingState.selectedVehicle.id === v.id;
        return `
          <div class="vehicle-card-choice" data-v-id="${v.id}" data-v-price="${vehiclePrice}" style="border: 2px solid ${isSelected ? 'var(--neon-green)' : 'var(--border-light)'}; border-radius: 12px; padding: 1rem; display: flex; align-items: center; justify-content: space-between; cursor: pointer; background: ${isSelected ? 'rgba(16, 185, 129, 0.04)' : 'white'};">
            <div class="vehicle-choice-details" style="display: flex; align-items: center; gap: 1rem;">
              <img src="${v.image}" style="width: 90px; height: 55px; object-fit: contain;" alt="${v.name}">
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <h4 style="font-size: 1rem; color: var(--text-dark);">${v.name}</h4>
                  <span style="font-size: 0.7rem; font-weight: 800; background: ${v.badgeColor}; color: white; padding: 0.15rem 0.5rem; border-radius: 50px;">
                    ${v.availabilityStatus}
                  </span>
                </div>
                <p style="font-size: 0.8rem; color: var(--text-muted);">${v.vehicleModels}</p>
                <div style="font-size: 0.75rem; color: var(--text-dark); margin-top: 0.2rem;">
                  <i class="fa-solid fa-user"></i> Max ${v.maxPassengers} passengers &nbsp;|&nbsp; <i class="fa-solid fa-suitcase"></i> Max ${v.maxLuggage} bags
                </div>
              </div>
            </div>
            <div class="vehicle-choice-price" style="text-align: right;">
              <div style="font-size: 1.4rem; font-weight: 800; color: var(--neon-green-hover);">${formatPrice(vehiclePrice)}</div>
              <span style="font-size: 0.75rem; color: var(--text-muted);">Fixed Total Rate</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <button class="btn-calculate-submit" id="btnGoToStep2" style="width: 100%;">
      Continue with ${bookingState.selectedVehicle.name} <i class="fa-solid fa-arrow-right"></i>
    </button>
  `;

  document.querySelectorAll('.vehicle-card-choice').forEach(card => {
    card.addEventListener('click', (e) => {
      document.querySelectorAll('.vehicle-card-choice').forEach(c => {
        c.style.borderColor = 'var(--border-light)';
        c.style.background = 'white';
      });
      const target = e.currentTarget;
      target.style.borderColor = 'var(--neon-green)';
      target.style.background = 'rgba(16, 185, 129, 0.04)';

      const vId = target.getAttribute('data-v-id');
      const vPrice = parseInt(target.getAttribute('data-v-price'));
      bookingState.selectedVehicle = fleetVehicles.find(v => v.id === vId);
      bookingState.finalPriceEUR = vPrice;
    });
  });

  document.getElementById('btnGoToStep2').addEventListener('click', () => openModalStep2Passenger());

  modalBackdrop.classList.add('active');
}

// MODAL STEP 2: PASSENGER FORM
function openModalStep2Passenger() {
  const modalBody = document.getElementById('modalBody');

  modalBody.innerHTML = `
    <div class="modal-booking-summary" style="background: #F8FAFC; border: 1px solid var(--border-light); border-radius: 12px; padding: 1rem 1.2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h4 style="color: var(--text-dark); font-size: 1rem;">Vehicle: ${bookingState.selectedVehicle.name}</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted);">Total Fixed Rate: <strong style="color: var(--neon-green-hover); font-size: 1.1rem;">${formatPrice(bookingState.finalPriceEUR)}</strong></p>
      </div>
      <span style="background: var(--neon-green); color: white; padding: 0.3rem 0.8rem; border-radius: 50px; font-weight: 700; font-size: 0.8rem;">Step 2 of 3</span>
    </div>

    <h4 style="margin-bottom: 1rem; color: var(--text-dark);">Passenger & Contact Information</h4>

    <form id="passengerForm">
      <div class="passenger-form-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem;">
        <div class="form-field-group passenger-form-full" style="grid-column: span 2;">
          <label><i class="fa-solid fa-user"></i> Full Name *</label>
          <input type="text" id="pName" class="form-control-input" placeholder="e.g. Alex Turner" required>
        </div>

        <div class="form-field-group">
          <label><i class="fa-solid fa-envelope"></i> Email Address *</label>
          <input type="email" id="pEmail" class="form-control-input" placeholder="alex@example.com" required>
        </div>

        <div class="form-field-group">
          <label><i class="fa-solid fa-phone"></i> Mobile Phone *</label>
          <input type="tel" id="pPhone" class="form-control-input" placeholder="+386 69 613 122" required>
        </div>

        <div class="form-field-group passenger-form-full" style="grid-column: span 2;">
          <label><i class="fa-solid fa-plane"></i> Flight Number (Optional - Free Flight Monitoring)</label>
          <input type="text" id="pFlight" class="form-control-input" placeholder="e.g. JU612 or LH1418">
        </div>

        <div class="passenger-form-actions" style="grid-column: span 2; display: flex; gap: 1rem; margin-top: 1rem;">
          <button type="button" class="btn-cta-outline" id="btnBackToStep1" style="background: #94A3B8; border: none; padding: 0.8rem 1.5rem; font-size: 0.95rem;">
            <i class="fa-solid fa-arrow-left"></i> Back
          </button>
          <button type="submit" class="btn-calculate-submit" style="margin-top: 0; flex-grow: 1;">
            Proceed to Checkout <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </form>
  `;

  document.getElementById('btnBackToStep1').addEventListener('click', () => openModalStep1VehicleConfirm());

  document.getElementById('passengerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    bookingState.passengerInfo = {
      name: document.getElementById('pName').value,
      email: document.getElementById('pEmail').value,
      phone: document.getElementById('pPhone').value,
      flight: document.getElementById('pFlight').value
    };
    openModalStep3Payment();
  });
}

// MODAL STEP 3: PAYMENT & CONFIRMATION
function openModalStep3Payment() {
  const modalBody = document.getElementById('modalBody');

  modalBody.innerHTML = `
    <div style="background: #F8FAFC; border: 1px solid var(--border-light); border-radius: 12px; padding: 1rem 1.2rem; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h4 style="color: var(--text-dark); font-size: 1rem;">Checkout Summary</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted);">Total Rate: <strong style="color: var(--neon-green-hover); font-size: 1.2rem;">${formatPrice(bookingState.finalPriceEUR)}</strong></p>
      </div>
      <span style="background: var(--neon-green); color: white; padding: 0.3rem 0.8rem; border-radius: 50px; font-weight: 700; font-size: 0.8rem;">Step 3 of 3</span>
    </div>

    <h4 style="margin-bottom: 1rem; color: var(--text-dark);">Choose Payment Method</h4>

    <div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem;">
      <label style="border: 2px solid var(--neon-green); border-radius: 12px; padding: 1.2rem; display: flex; align-items: center; gap: 1rem; cursor: pointer; background: rgba(16, 185, 129, 0.04);">
        <input type="radio" name="payOpt" value="onsite" checked>
        <div>
          <i class="fa-solid fa-hand-holding-dollar" style="color: var(--neon-green-hover); font-size: 1.3rem;"></i>
          <strong style="margin-left: 0.5rem;">Pay On-Site to Driver (Cash or Credit Card)</strong>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">Zero upfront payment required. Pay directly upon arrival.</p>
        </div>
      </label>

      <label style="border: 1px solid var(--border-light); border-radius: 12px; padding: 1.2rem; display: flex; align-items: center; gap: 1rem; cursor: pointer;">
        <input type="radio" name="payOpt" value="online">
        <div>
          <i class="fa-solid fa-credit-card" style="color: var(--text-dark); font-size: 1.3rem;"></i>
          <strong style="margin-left: 0.5rem;">Instant Online Payment (Credit Card / Google Pay)</strong>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">Encrypted & secure checkout with immediate email receipt.</p>
        </div>
      </label>
    </div>

    <button class="btn-calculate-submit" id="btnFinalConfirm" style="width: 100%; background: var(--neon-green-hover);">
      <i class="fa-solid fa-circle-check"></i> Complete Reservation Now
    </button>
  `;

  document.getElementById('btnFinalConfirm').addEventListener('click', () => {
    const bookingRef = 'STX-' + Math.floor(100000 + Math.random() * 900000);
    renderSuccessScreen(bookingRef);
  });
}

// SUCCESS SCREEN
function renderSuccessScreen(bookingRef) {
  const modalBody = document.getElementById('modalBody');

  modalBody.innerHTML = `
    <div style="text-align: center; padding: 1.5rem 0;">
      <div style="width: 70px; height: 70px; background: rgba(16, 185, 129, 0.15); color: var(--neon-green-hover); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.2rem; margin: 0 auto 1rem auto;">
        <i class="fa-solid fa-check"></i>
      </div>

      <h2 style="color: var(--text-dark); margin-bottom: 0.4rem;">Booking Confirmed!</h2>
      <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 1.5rem;">
        Your Booking Reference is <strong style="color: var(--text-dark); font-size: 1.1rem;">#${bookingRef}</strong>
      </p>

      <div style="background: #F8FAFC; border: 1px solid var(--border-light); border-radius: 12px; padding: 1.2rem; text-align: left; margin-bottom: 1.5rem; font-size: 0.9rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-muted);">Passenger:</span>
          <strong>${bookingState.passengerInfo.name}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-muted);">Route:</span>
          <strong>${bookingState.pickup} → ${bookingState.dropoff}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-muted);">Vehicle Class:</span>
          <strong>${bookingState.selectedVehicle.name} (${bookingState.selectedVehicle.availabilityStatus})</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-muted);">Pickup Date & Time:</span>
          <strong>${bookingState.date} at ${bookingState.time}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; border-top: 1px solid var(--border-light); padding-top: 0.5rem; font-size: 1.05rem;">
          <span>Fixed Total Rate:</span>
          <strong style="color: var(--neon-green-hover);">${formatPrice(bookingState.finalPriceEUR)}</strong>
        </div>
      </div>

      <div style="display: flex; gap: 1rem;">
        <button class="btn-whatsapp-pill" id="btnSendWhatsAppReceipt" style="flex-grow: 1; justify-content: center; border-radius: var(--radius-pill);">
          <i class="fa-brands fa-whatsapp"></i> Send to WhatsApp Dispatch
        </button>
        <button class="btn-cta-outline" id="btnCloseSuccess" style="background: #64748B; border: none; padding: 0.8rem 1.5rem;">
          Close
        </button>
      </div>
    </div>
  `;

  document.getElementById('btnCloseSuccess').addEventListener('click', () => {
    document.getElementById('bookingModal').classList.remove('active');
  });

  document.getElementById('btnSendWhatsAppReceipt').addEventListener('click', () => {
    const msg = `Hello StayTaxi! I just completed booking reference #${bookingRef} for ${bookingState.selectedVehicle.name} from ${bookingState.pickup} to ${bookingState.dropoff} on ${bookingState.date} at ${bookingState.time}. Passenger: ${bookingState.passengerInfo.name}.`;
    window.open(`https://api.whatsapp.com/send?phone=38669305778&text=${encodeURIComponent(msg)}`, '_blank');
  });
}

// FAQ ACCORDION HANDLER
function initFaqAccordion() {
  document.querySelectorAll('.faq-header').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.parentElement;
      card.classList.toggle('active');
    });
  });
}
