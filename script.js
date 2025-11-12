// Wait for the DOM to be fully loaded before running script
document.addEventListener('DOMContentLoaded', () => {

    // --- Mobile Menu Logic ---
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');

    // Check if the menu elements exist before adding a listener
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
            // Toggles the 'hidden' class on the mobile menu
            mobileMenu.classList.toggle('hidden');
        });
    }

    // --- Form Submission Logic ---
    const form = document.getElementById('quote-form');
    const formMessage = document.getElementById('form-message');

    // Check if the form exists before adding a listener
    if (form) {
        form.addEventListener('submit', async function(event) {
            // 1. Prevent the default form submission (which causes a page reload)
            event.preventDefault();

            // 2. Collect all form data
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // Log the collected data to the console for verification
            console.log('Submitting data:', data); 

            // 3. Define the backend endpoint URL
            const endpoint = 'http://localhost:3000/submit-data';

            try {
                // 4. Send the data to the server using the fetch API
                const response = await fetch(endpoint, {
                    method: 'POST', 
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data), 
                });

                // 5. Handle the response from the server
                if (response.ok) {
                    const result = await response.json();
                    formMessage.textContent = '✅ Success! Your request has been submitted.';
                    formMessage.className = 'mt-4 text-center text-green-700 font-bold';
                    form.reset(); // Clear the form on successful submission
                } else {
                    // Handle server errors (e.g., 400, 500)
                    const errorData = await response.json();
                    formMessage.textContent = `❌ Error: ${errorData.message || 'Failed to submit request.'}`;
                    formMessage.className = 'mt-4 text-center text-red-700 font-bold';
                }
            } catch (error) {
                // Handle network errors (e.g., server is down)
                console.error('Network or CORS Error:', error);
                formMessage.textContent = '❌ Network Error: Could not connect to the server.';
                formMessage.className = 'mt-4 text-center text-red-700 font-bold';
            }

            // Show the message div
            formMessage.classList.remove('hidden');
        });
    }
});
// Wait for the DOM to be fully loaded before running script
document.addEventListener('DOMContentLoaded', () => {

    // --- Mobile Menu Logic (EXISTING) ---
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');

    // Check if the menu elements exist before adding a listener
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
            // Toggles the 'hidden' class on the mobile menu
            mobileMenu.classList.toggle('hidden');
        });
    }

    // --- Fare Calculator Logic (NEW) ---
    const calculateFareBtn = document.getElementById('calculate-fare-btn');
    const weightInput = document.getElementById('shipmentWeight');
    const fareResultSpan = document.getElementById('fare-result');
    const calculatedFareInput = document.getElementById('calculatedFare'); // Hidden input for form submission

    // Define your rate structure here
    const BASE_RATE = 500; // Base charge (e.g., documentation, handling)
    const RATE_PER_KG = 30; // Rate per kilogram (can be dynamic, but fixed for this example)

    function calculateFare() {
        const weight = parseFloat(weightInput.value);
        
        if (isNaN(weight) || weight <= 0) {
            fareResultSpan.textContent = '₹ 0.00';
            calculatedFareInput.value = 0;
            return;
        }

        // Simple calculation: Base Rate + (Weight * Rate per KG)
        const fare = BASE_RATE + (weight * RATE_PER_KG);
        
        // Round to 2 decimal places
        const formattedFare = fare.toFixed(2);
        
        // Update the display and the hidden input for submission
        fareResultSpan.textContent = `₹ ${formattedFare}`;
        calculatedFareInput.value = formattedFare;
    }

    if (calculateFareBtn) {
        calculateFareBtn.addEventListener('click', calculateFare);
        // Also calculate on weight input change for a smoother experience
        weightInput.addEventListener('input', calculateFare); 
    }

    // --- Form Submission Logic (UPDATED) ---
    const form = document.getElementById('quote-form');
    const formMessage = document.getElementById('form-message');

    // Check if the form exists before adding a listener
    if (form) {
        form.addEventListener('submit', async function(event) {
            // 1. Prevent the default form submission (which causes a page reload)
            event.preventDefault();

            // 2. Collect all form data (includes new fare fields)
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Convert numerical fields from strings to numbers before sending
            if (data.shipmentWeight) data.shipmentWeight = parseFloat(data.shipmentWeight);
            if (data.calculatedFare) data.calculatedFare = parseFloat(data.calculatedFare);

            // Log the collected data to the console for verification
            console.log('Submitting data:', data); 

            // 3. Define the backend endpoint URL
            const endpoint = 'http://localhost:3000/submit-data';

            try {
                // 4. Send the data to the server
                const response = await fetch(endpoint, {
                    method: 'POST', 
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data), 
                });

                // 5. Handle the response from the server
                if (response.ok) {
                    const result = await response.json();
                    formMessage.textContent = '✅ Success! Your request has been submitted.';
                    formMessage.className = 'mt-4 text-center text-green-700 font-bold';
                    form.reset(); // Clear the form on successful submission
                    // Reset fare display after successful submission
                    fareResultSpan.textContent = '₹ 0.00';
                    calculatedFareInput.value = 0;
                } else {
                    // Handle server errors (e.g., 400, 500)
                    const errorData = await response.json();
                    formMessage.textContent = `❌ Error: ${errorData.message || 'Failed to submit request.'}`;
                    formMessage.className = 'mt-4 text-center text-red-700 font-bold';
                }
            } catch (error) {
                // Handle network errors (e.g., server is down)
                console.error('Network or CORS Error:', error);
                formMessage.textContent = '❌ Network Error: Could not connect to the server.';
                formMessage.className = 'mt-4 text-center text-red-700 font-bold';
            }

            // Show the message div
            formMessage.classList.remove('hidden');
        });
    }
});