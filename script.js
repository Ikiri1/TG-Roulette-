// Initialize Telegram Web App
let tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    
    // Set theme colors
    tg.setHeaderColor('#1e293b');
    tg.setBackgroundColor('#0f172a');
} else {
    // Fallback for testing outside Telegram
    console.log('Telegram WebApp not available - running in test mode');
}

// Game state
let balance = parseInt(localStorage.getItem('rouletteBalance')) || 0;
let selectedColor = null;
let selectedBetAmount = 10;
let gameHistory = JSON.parse(localStorage.getItem('rouletteHistory')) || [];
let currentRotation = parseFloat(localStorage.getItem('rouletteRotation')) || 0; // Track current wheel rotation

// DOM elements - will be initialized after DOM is ready
let balanceElement, betAmountInput, quickBetButtons, colorButtons, spinButton;
let resultSection, resultMessage, winningColorDisplay, rouletteWheel, historyList;

function initializeDOMElements() {
    balanceElement = document.getElementById('balance');
    betAmountInput = document.getElementById('betAmount');
    quickBetButtons = document.querySelectorAll('.quick-bet');
    colorButtons = document.querySelectorAll('.color-btn');
    spinButton = document.getElementById('spinButton');
    resultSection = document.getElementById('resultSection');
    resultMessage = document.getElementById('resultMessage');
    winningColorDisplay = document.getElementById('winningColorDisplay');
    rouletteWheel = document.getElementById('rouletteWheel');
    historyList = document.getElementById('historyList');

    // Payment elements
    addFundsButton = document.getElementById('addFundsButton');
    withdrawButton = document.getElementById('withdrawButton');
    depositModal = document.getElementById('depositModal');
    closeModal = document.getElementById('closeModal');
    generatePaymentButton = document.getElementById('generatePaymentButton');
    paymentInfo = document.getElementById('paymentInfo');
    copyAddressButton = document.getElementById('copyAddress');
    qrCodeContainer = document.getElementById('qrCodeContainer');
    paymentStatus = document.getElementById('paymentStatus');
    paymentAmountDisplay = document.getElementById('paymentAmountDisplay');
    ltcAddressInput = document.getElementById('ltcAddress');
}


// Payment state
let currentPaymentAddress = null;
let currentPaymentAmount = 0;
let paymentCheckInterval = null;
let pendingPayments = JSON.parse(localStorage.getItem('pendingPayments')) || {};

// Initialize after DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

function initializeApp() {
    initializeDOMElements();
    updateBalance();
    updateHistory();
    setupEventListeners();
    
    // Set initial wheel position
    if (rouletteWheel) {
        rouletteWheel.style.transform = `rotate(${currentRotation}deg)`;
    }
}

function setupEventListeners() {
    // Quick bet buttons
    quickBetButtons.forEach(button => {
        button.addEventListener('click', () => {
            const amount = parseInt(button.dataset.amount);
            betAmountInput.value = amount;
            selectedBetAmount = amount;
            checkSpinButtonState();
        });
    });

    // Bet amount input
    betAmountInput.addEventListener('input', (e) => {
        selectedBetAmount = parseInt(e.target.value) || 0;
        checkSpinButtonState();
    });

    // Color selection buttons
    colorButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove previous selection
            colorButtons.forEach(btn => btn.classList.remove('selected'));
            
            // Add selection to clicked button
            button.classList.add('selected');
            selectedColor = button.dataset.color;
            checkSpinButtonState();
        });
    });

    // Spin button
    spinButton.addEventListener('click', () => {
        if (canSpin()) {
            spin();
        }
    });

}

function checkSpinButtonState() {
    const betAmount = parseInt(selectedBetAmount) || 0;
    const canSpin = selectedColor !== null && 
                    betAmount > 0 && 
                    betAmount <= balance;
    
    spinButton.disabled = !canSpin;
}

function canSpin() {
    const betAmount = parseInt(selectedBetAmount) || 0;
    return selectedColor !== null && 
           betAmount > 0 && 
           betAmount <= balance;
}

function spin() {
    if (!canSpin()) {
        return;
    }

    const betAmount = parseInt(selectedBetAmount);
    
    // Disable controls during spin
    spinButton.disabled = true;
    betAmountInput.disabled = true;
    colorButtons.forEach(btn => btn.style.pointerEvents = 'none');
    quickBetButtons.forEach(btn => btn.disabled = true);
    
    // Hide result section
    resultSection.style.display = 'none';
    
    // Get current rotation from the DOM element or use stored value
    try {
        const computedStyle = window.getComputedStyle(rouletteWheel);
        const matrix = computedStyle.transform;
        
        // Parse the current transform if it exists
        if (matrix && matrix !== 'none') {
            const values = matrix.split('(')[1].split(')')[0].split(',');
            const a = parseFloat(values[0]);
            const b = parseFloat(values[1]);
            const angle = Math.round(Math.atan2(b, a) * (180 / Math.PI));
            const normalizedAngle = angle < 0 ? angle + 360 : angle;
            currentRotation = normalizedAngle;
        }
    } catch (e) {
        // If parsing fails, use the stored currentRotation value
        console.log('Using stored rotation:', currentRotation);
    }
    
    // Add spinning animation class
    rouletteWheel.classList.add('spinning');
    
    // American Roulette: 38 slots in exact casino order
    // Order: 0(G), 28(B), 9(R), 26(B), 30(R), 11(B), 7(R), 20(B), 32(R), 17(B),
    //        5(R), 22(B), 34(R), 15(B), 3(R), 24(B), 36(R), 13(B), 1(R), 00(G),
    //        27(R), 10(B), 25(R), 29(B), 12(R), 8(B), 19(R), 31(B), 18(R), 6(B),
    //        21(R), 33(B), 16(R), 4(B), 23(R), 35(B), 14(R), 2(B)
    const slotColors = [
        'green',  // 0 - slot 0
        'black',  // 28 - slot 1
        'red',    // 9 - slot 2
        'black',  // 26 - slot 3
        'red',    // 30 - slot 4
        'black',  // 11 - slot 5
        'red',    // 7 - slot 6
        'black',  // 20 - slot 7
        'red',    // 32 - slot 8
        'black',  // 17 - slot 9
        'red',    // 5 - slot 10
        'black',  // 22 - slot 11
        'red',    // 34 - slot 12
        'black',  // 15 - slot 13
        'red',    // 3 - slot 14
        'black',  // 24 - slot 15
        'red',    // 36 - slot 16
        'black',  // 13 - slot 17
        'red',    // 1 - slot 18
        'green',  // 00 - slot 19
        'red',    // 27 - slot 20
        'black',  // 10 - slot 21
        'red',    // 25 - slot 22
        'black',  // 29 - slot 23
        'red',    // 12 - slot 24
        'black',  // 8 - slot 25
        'red',    // 19 - slot 26
        'black',  // 31 - slot 27
        'red',    // 18 - slot 28
        'black',  // 6 - slot 29
        'red',    // 21 - slot 30
        'black',  // 33 - slot 31
        'red',    // 16 - slot 32
        'black',  // 4 - slot 33
        'red',    // 23 - slot 34
        'black',  // 35 - slot 35
        'red',    // 14 - slot 36
        'black'   // 2 - slot 37
    ];
    
    // Generate random slot (0-37)
    const slot = Math.floor(Math.random() * 38);
    
    // Get winning color from the exact casino order
    const winningColor = slotColors[slot];
    
    // Calculate final rotation based on winning slot
    // Each slot is 360/38 = 9.4737 degrees
    const slotSize = 360 / 38;
    const slotRotation = slot * slotSize;
    const randomOffset = Math.random() * slotSize; // Random position within the slot
    
    // Calculate final rotation starting from current position
    // Add multiple full rotations (2160deg = 6 full spins) plus the slot position
    const additionalRotations = 2160; // 6 full spins for visual effect
    const targetAngle = slotRotation + randomOffset; // Target angle (0-360)
    const finalRotation = currentRotation + additionalRotations + targetAngle;
    
    // Force a reflow to ensure the transition works
    rouletteWheel.offsetHeight;
    
    // Apply the rotation
    rouletteWheel.style.transform = `rotate(${finalRotation}deg)`;
    
    // Wait for animation to complete (8 seconds for double duration)
    setTimeout(() => {
        // Calculate the normalized final position (0-360)
        const normalizedRotation = finalRotation % 360;
        const finalNormalized = normalizedRotation < 0 ? normalizedRotation + 360 : normalizedRotation;
        
        // Remove spinning class to disable transition
        rouletteWheel.classList.remove('spinning');
        
        // Immediately reset to normalized value without transition
        // This prevents the rotation value from growing infinitely
        rouletteWheel.style.transition = 'none';
        rouletteWheel.style.transform = `rotate(${finalNormalized}deg)`;
        
        // Force a reflow
        rouletteWheel.offsetHeight;
        
        // Restore transition for next spin
        setTimeout(() => {
            rouletteWheel.style.transition = '';
        }, 10);
        
        // Update current rotation
        currentRotation = finalNormalized;
        localStorage.setItem('rouletteRotation', currentRotation.toString());
        
        processResult(winningColor, betAmount);
    }, 8000);
}

function processResult(winningColor, betAmount) {
    const won = selectedColor === winningColor;
    
    if (won) {
        // User wins - double the bet
        balance += betAmount;
        showResult(true, winningColor, betAmount);
    } else {
        // User loses - subtract the bet
        balance -= betAmount;
        showResult(false, winningColor, betAmount);
    }
    
    // Update balance
    updateBalance();
    localStorage.setItem('rouletteBalance', balance.toString());
    
    // Add to history
    gameHistory.unshift(winningColor);
    if (gameHistory.length > 10) {
        gameHistory = gameHistory.slice(0, 10);
    }
    localStorage.setItem('rouletteHistory', JSON.stringify(gameHistory));
    updateHistory();
    
    // Re-enable controls
    betAmountInput.disabled = false;
    colorButtons.forEach(btn => btn.style.pointerEvents = 'auto');
    quickBetButtons.forEach(btn => btn.disabled = false);
    
    // Re-enable spin button if conditions are met
    checkSpinButtonState();
}

function showResult(won, winningColor, betAmount) {
    resultSection.style.display = 'block';
    
    const colorNames = {
        green: 'Green',
        red: 'Red',
        black: 'Black'
    };
    
    const userColorName = colorNames[selectedColor];
    const winningColorName = colorNames[winningColor];
    
    if (won) {
        resultMessage.textContent = `🎉 You chose ${userColorName}! You win!`;
        resultMessage.className = 'result-message win';
        winningColorDisplay.innerHTML = `
            <div style="margin-bottom: 3px;">Winning: <span class="color-badge ${winningColor}">${winningColorName}</span></div>
            <div>Won <strong>${betAmount}</strong> | Balance: <strong>${balance}</strong></div>
        `;
        
        // Haptic feedback for win
        if (tg && tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('success');
        }
    } else {
        resultMessage.textContent = `😔 You chose ${userColorName}, but the result was ${winningColorName}.`;
        resultMessage.className = 'result-message lose';
        winningColorDisplay.innerHTML = `
            <div style="margin-bottom: 3px;">Winning: <span class="color-badge ${winningColor}">${winningColorName}</span></div>
            <div>Lost <strong>${betAmount}</strong> | Balance: <strong>${balance}</strong></div>
        `;
        
        // Haptic feedback for loss
        if (tg && tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('error');
        }
    }
    
    // Don't scroll - keep results visible without scrolling
}

function resetGame() {
    resultSection.style.display = 'none';
    selectedColor = null;
    selectedBetAmount = 10;
    betAmountInput.value = 10;
    
    // Remove color selection
    colorButtons.forEach(btn => btn.classList.remove('selected'));
    
    // Don't reset wheel rotation - keep it where it stopped
    // Wheel stays in place after each spin
    
    checkSpinButtonState();
}

function updateBalance() {
    balanceElement.textContent = balance;
    
    // Change color if balance is low
    if (balance < 100) {
        balanceElement.style.color = '#ef4444';
    } else if (balance < 500) {
        balanceElement.style.color = '#f59e0b';
    } else {
        balanceElement.style.color = '#ffd700';
    }
}

function updateHistory() {
    historyList.innerHTML = '';
    
    if (gameHistory.length === 0) {
        historyList.innerHTML = '<div style="color: #6b7280; font-style: italic;">No history yet</div>';
        return;
    }
    
    gameHistory.forEach(color => {
        const item = document.createElement('div');
        item.className = `history-item ${color}`;
        item.textContent = color.charAt(0).toUpperCase() + color.slice(1);
        historyList.appendChild(item);
    });
}

// Theme colors are set in the initialization above

// Payment Functions
function openDepositModal() {
    if (!depositModal || !paymentInfo || !generatePaymentButton) {
        console.error('Deposit modal elements not found');
        return;
    }
    depositModal.style.display = 'flex';
    paymentInfo.style.display = 'none';
    currentPaymentAddress = null;
    currentPaymentAmount = 0;
    if (paymentCheckInterval) {
        clearInterval(paymentCheckInterval);
        paymentCheckInterval = null;
    }
    generatePaymentButton.disabled = false;
}

function closeDepositModal() {
    depositModal.style.display = 'none';
    if (paymentCheckInterval) {
        clearInterval(paymentCheckInterval);
        paymentCheckInterval = null;
    }
}

function generatePaymentAddress() {
    // Fixed wallet address
    const fixedAddress = 'ltc1qfwa42k594289x8s0lchfx74vres8axg7wmduaz';
    currentPaymentAddress = fixedAddress;
    
    // Display payment info immediately
    ltcAddressInput.value = fixedAddress;
    paymentInfo.style.display = 'block';
    generatePaymentButton.disabled = true;
    
    // Generate QR code (without amount since we don't know the deposit amount)
    generateQRCode(fixedAddress, null);
    
    // Update status
    paymentStatus.innerHTML = `
        <div class="status-waiting">Send any amount of LTC to this address</div>
    `;
}

function generateQRCode(address, amount) {
    qrCodeContainer.innerHTML = '';
    const qrData = amount ? `litecoin:${address}?amount=${amount}` : `litecoin:${address}`;
    
    QRCode.toCanvas(qrCodeContainer, qrData, {
        width: 200,
        margin: 2,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    }, (error) => {
        if (error) {
            console.error('QR Code generation error:', error);
            qrCodeContainer.innerHTML = '<p style="color: #e2e8f0;">QR Code generation failed</p>';
        }
    });
}

function copyAddressToClipboard() {
    if (!ltcAddressInput) {
        console.error('LTC address input not found');
        return;
    }
    
    ltcAddressInput.select();
    ltcAddressInput.setSelectionRange(0, 99999); // For mobile devices
    
    try {
        document.execCommand('copy');
        copyAddressButton.textContent = 'Copied!';
        setTimeout(() => {
            copyAddressButton.textContent = 'Copy';
        }, 2000);
        
        // Haptic feedback
        if (tg && tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('success');
        }
    } catch (err) {
        console.error('Copy failed:', err);
        // Fallback: show address in alert
        alert('Address: ' + ltcAddressInput.value);
    }
}

function startPaymentCheck(paymentId) {
    // Check for payment every 10 seconds
    paymentCheckInterval = setInterval(() => {
        checkPaymentStatus(paymentId);
    }, 10000);
    
    // Also check immediately
    checkPaymentStatus(paymentId);
}

function checkPaymentStatus(paymentId) {
    // PRODUCTION: Replace this with your backend API call
    // Example:
    // fetch(`/api/check-payment/${paymentId}`)
    //     .then(response => response.json())
    //     .then(data => {
    //         if (data.confirmed) {
    //             // Payment confirmed - add to balance
    //             balance += payment.credits;
    //             updateBalance();
    //             // ... rest of confirmation code
    //         }
    //     });
    
    // For demo: Simulate payment confirmation after 30 seconds
    const payment = pendingPayments[paymentId];
    
    if (!payment) {
        clearInterval(paymentCheckInterval);
        return;
    }
    
    const timeElapsed = Date.now() - payment.timestamp;
    
    // Simulate payment confirmation (in production, replace with real API call)
    // For demo purposes, we'll simulate confirmation after 30 seconds
    if (timeElapsed > 30000 && !payment.confirmed) {
        // Payment confirmed!
        payment.confirmed = true;
        pendingPayments[paymentId] = payment;
        localStorage.setItem('pendingPayments', JSON.stringify(pendingPayments));
        
        // Add credits to balance
        balance += payment.credits;
        updateBalance();
        localStorage.setItem('rouletteBalance', balance.toString());
        
        // Update UI
        paymentStatus.innerHTML = `
            <div class="status-confirmed">✓ Payment Confirmed!</div>
            <div class="payment-amount-display">Added <span>${payment.credits}</span> credits to your balance</div>
        `;
        
        // Stop checking
        clearInterval(paymentCheckInterval);
        paymentCheckInterval = null;
        
        // Haptic feedback
        if (tg && tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred('success');
        }
        
        // Auto-close modal after 3 seconds
        setTimeout(() => {
            closeDepositModal();
        }, 3000);
    }
}

// Check for pending payments on page load
function checkPendingPayments() {
    const now = Date.now();
    for (const paymentId in pendingPayments) {
        const payment = pendingPayments[paymentId];
        const timeElapsed = now - payment.timestamp;
        
        // If payment is older than 30 seconds and not confirmed, simulate confirmation
        if (timeElapsed > 30000 && !payment.confirmed) {
            payment.confirmed = true;
            balance += payment.credits;
            updateBalance();
            localStorage.setItem('rouletteBalance', balance.toString());
        }
    }
    
    // Clean up old confirmed payments (older than 1 hour)
    for (const paymentId in pendingPayments) {
        const payment = pendingPayments[paymentId];
        if (payment.confirmed && (now - payment.timestamp) > 3600000) {
            delete pendingPayments[paymentId];
        }
    }
    
    localStorage.setItem('pendingPayments', JSON.stringify(pendingPayments));
}

// Check pending payments on initialization
checkPendingPayments();

// Withdraw Functions
function openWithdrawModal() {
    const withdrawAmount = prompt('Enter amount to withdraw (credits):');
    
    if (!withdrawAmount || isNaN(withdrawAmount) || parseFloat(withdrawAmount) <= 0) {
        return;
    }
    
    const amount = parseFloat(withdrawAmount);
    
    if (amount > balance) {
        alert('Insufficient balance!');
        return;
    }
    
    if (amount < 10) {
        alert('Minimum withdrawal is 10 credits');
        return;
    }
    
    // Calculate LTC equivalent (1 LTC = 1000 credits)
    const ltcAmount = amount / 1000;
    
    // In production, this would call your backend API to process withdrawal
    // For now, we'll show a confirmation and deduct from balance
    const confirmWithdraw = confirm(
        `Withdraw ${amount} credits (${ltcAmount.toFixed(3)} LTC)?\n\n` +
        `Your LTC address will be required to process the withdrawal.`
    );
    
    if (confirmWithdraw) {
        // Prompt for LTC address
        const ltcAddress = prompt('Enter your LTC address to receive funds:');
        
        if (!ltcAddress || ltcAddress.trim() === '') {
            alert('LTC address is required');
            return;
        }
        
        // Validate LTC address format (starts with L or M)
        if (!ltcAddress.match(/^[LM][a-km-zA-HJ-NP-Z1-9]{25,34}$/)) {
            alert('Invalid LTC address format');
            return;
        }
        
        // Process withdrawal
        processWithdrawal(amount, ltcAddress);
    }
}

function processWithdrawal(amount, address) {
    // Deduct from balance immediately
    balance -= amount;
    updateBalance();
    localStorage.setItem('rouletteBalance', balance.toString());
    
    // In production, this would call your backend API
    // Example:
    // fetch('/api/withdraw', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ amount: amount, address: address })
    // })
    // .then(response => response.json())
    // .then(data => {
    //     if (data.success) {
    //         alert('Withdrawal request submitted!');
    //     }
    // });
    
    alert(
        `Withdrawal request submitted!\n\n` +
        `Amount: ${amount} credits (${(amount/1000).toFixed(3)} LTC)\n` +
        `Address: ${address}\n\n` +
        `Your withdrawal will be processed shortly.`
    );
    
    // Haptic feedback
    if (tg && tg.HapticFeedback) {
        tg.HapticFeedback.notificationOccurred('success');
    }
}

// Event listeners for payment buttons
if (addFundsButton) {
    addFundsButton.addEventListener('click', () => {
        openDepositModal();
    });
}

// Withdraw button is now decorative only - no functionality
if (withdrawButton) {
    withdrawButton.addEventListener('click', (e) => {
        e.preventDefault();
        // Button is decorative only - no action
    });
    withdrawButton.style.cursor = 'default';
    withdrawButton.style.opacity = '0.6';
}

if (closeModal) {
    closeModal.addEventListener('click', () => {
        closeDepositModal();
    });
}

if (generatePaymentButton) {
    generatePaymentButton.addEventListener('click', () => {
        generatePaymentAddress();
    });
}

if (copyAddressButton) {
    copyAddressButton.addEventListener('click', () => {
        copyAddressToClipboard();
    });
}

