document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const viewAccountsBtn = document.getElementById('viewAccountsBtn');
    const createAccountBtn = document.getElementById('createAccountBtn');
    const depositBtn = document.getElementById('depositBtn');
    const withdrawBtn = document.getElementById('withdrawBtn');
    const transferBtn = document.getElementById('transferBtn');
    const viewTransactionsBtn = document.getElementById('viewTransactionsBtn');
    const viewTransactionsBtn2 = document.getElementById('viewTransactionsBtn2');
    
    const mainContent = document.getElementById('mainContent');
    
    // Modal elements
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close');
    
    // Form elements
    const createAccountForm = document.getElementById('createAccountForm');
    const depositForm = document.getElementById('depositForm');
    const withdrawForm = document.getElementById('withdrawForm');
    const transferForm = document.getElementById('transferForm');
    
    // Event Listeners
    viewAccountsBtn.addEventListener('click', loadAccounts);
    createAccountBtn.addEventListener('click', () => openModal('createAccountModal'));
    depositBtn.addEventListener('click', () => openModal('depositModal'));
    withdrawBtn.addEventListener('click', () => openModal('withdrawModal'));
    transferBtn.addEventListener('click', () => openModal('transferModal'));
    viewTransactionsBtn.addEventListener('click', () => openModal('transactionsModal'));
    viewTransactionsBtn2.addEventListener('click', loadTransactions);
    
    // Close modals when clicking the X button
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            modals.forEach(modal => {
                modal.style.display = 'none';
            });
        });
    });
    
    // Close modal when clicking outside the modal content
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // Form submissions
    if (createAccountForm) {
        createAccountForm.addEventListener('submit', handleCreateAccount);
    }
    
    if (depositForm) {
        depositForm.addEventListener('submit', handleDeposit);
    }
    
    if (withdrawForm) {
        withdrawForm.addEventListener('submit', handleWithdraw);
    }
    
    if (transferForm) {
        transferForm.addEventListener('submit', handleTransfer);
    }
    
    // Functions
    function openModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }
    
    function closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }
    
    function showMessage(message, isError = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isError ? 'error' : 'success'}`;
        messageDiv.textContent = message;
        
        // Remove any existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());
        
        // Add the new message
        mainContent.insertBefore(messageDiv, mainContent.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
    
    // API Functions
    async function fetchData(url, options = {}) {
        showLoading();
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Something went wrong');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error:', error);
            showMessage(error.message || 'An error occurred', true);
            throw error;
        } finally {
            hideLoading();
        }
    }
    
    function showLoading() {
        let loader = document.getElementById('loader');
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'loader';
            loader.className = 'spinner';
            document.body.appendChild(loader);
        }
        loader.style.display = 'block';
    }
    
    function hideLoading() {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.style.display = 'none';
        }
    }
    
    // Account Functions
    async function loadAccounts() {
        try {
            const accounts = await fetchData('/BankingSystem/api/accounts');
            
            let html = `
                <h2>Bank Accounts</h2>
                <div class="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Account Number</th>
                                <th>Customer ID</th>
                                <th>Account Type</th>
                                <th>Balance</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            // In a real app, you would map through the accounts array
            // For now, we'll show a message
            if (!accounts || accounts.length === 0) {
                html += `
                    <tr>
                        <td colspan="5" style="text-align: center;">No accounts found</td>
                    </tr>
                `;
            } else {
                accounts.forEach(account => {
                    html += `
                        <tr>
                            <td>${account.accountNumber}</td>
                            <td>${account.customerId}</td>
                            <td>${account.accountType}</td>
                            <td>$${account.balance.toFixed(2)}</td>
                            <td>
                                <button onclick="window.viewAccountDetails('${account.accountNumber}')">View</button>
                                <button onclick="window.viewAccountTransactions('${account.accountNumber}')">Transactions</button>
                            </td>
                        </tr>
                    `;
                });
            }
            
            html += `
                        </tbody>
                    </table>
                </div>
            `;
            
            mainContent.innerHTML = html;
        } catch (error) {
            console.error('Error loading accounts:', error);
            showMessage('Failed to load accounts', true);
        }
    }
    
    async function handleCreateAccount(event) {
        event.preventDefault();
        
        const customerName = document.getElementById('customerName').value;
        const customerEmail = document.getElementById('customerEmail').value;
        const accountType = document.getElementById('accountType').value;
        const initialDeposit = parseFloat(document.getElementById('initialDeposit').value);
        
        // In a real app, you would create a customer first and get the customer ID
        // For simplicity, we'll use a hardcoded customer ID
        const customerId = 1;
        
        try {
            // In a real app, you would generate a proper account number
            const accountNumber = 'ACC' + Math.floor(1000 + Math.random() * 9000);
            
            const newAccount = {
                accountNumber: accountNumber,
                customerId: customerId,
                accountType: accountType,
                balance: initialDeposit
            };
            
            const response = await fetchData('/BankingSystem/api/accounts', {
                method: 'POST',
                body: JSON.stringify(newAccount)
            });
            
            showMessage('Account created successfully!');
            closeModal('createAccountModal');
            createAccountForm.reset();
            loadAccounts();
        } catch (error) {
            console.error('Error creating account:', error);
            showMessage('Failed to create account: ' + error.message, true);
        }
    }
    
    // Transaction Functions
    async function handleDeposit(event) {
        event.preventDefault();
        
        const accountNumber = document.getElementById('depositAccount').value;
        const amount = parseFloat(document.getElementById('depositAmount').value);
        const description = document.getElementById('depositDescription').value || 'Deposit';
        
        try {
            await fetchData(`/BankingSystem/api/accounts/${accountNumber}/deposit`, {
                method: 'POST',
                body: JSON.stringify({
                    amount: amount.toString(),
                    description: description
                })
            });
            
            showMessage('Deposit successful!');
            closeModal('depositModal');
            depositForm.reset();
            loadAccounts();
        } catch (error) {
            console.error('Error processing deposit:', error);
            showMessage('Deposit failed: ' + error.message, true);
        }
    }
    
    async function handleWithdraw(event) {
        event.preventDefault();
        
        const accountNumber = document.getElementById('withdrawAccount').value;
        const amount = parseFloat(document.getElementById('withdrawAmount').value);
        const description = document.getElementById('withdrawDescription').value || 'Withdrawal';
        
        try {
            await fetchData(`/BankingSystem/api/accounts/${accountNumber}/withdraw`, {
                method: 'POST',
                body: JSON.stringify({
                    amount: amount.toString(),
                    description: description
                })
            });
            
            showMessage('Withdrawal successful!');
            closeModal('withdrawModal');
            withdrawForm.reset();
            loadAccounts();
        } catch (error) {
            console.error('Error processing withdrawal:', error);
            showMessage('Withdrawal failed: ' + error.message, true);
        }
    }
    
    async function handleTransfer(event) {
        event.preventDefault();
        
        const fromAccount = document.getElementById('fromAccount').value;
        const toAccount = document.getElementById('toAccount').value;
        const amount = parseFloat(document.getElementById('transferAmount').value);
        const description = document.getElementById('transferDescription').value || 'Transfer';
        
        try {
            await fetchData(`/BankingSystem/api/accounts/${fromAccount}/transfer`, {
                method: 'POST',
                body: JSON.stringify({
                    toAccount: toAccount,
                    amount: amount.toString(),
                    description: description
                })
            });
            
            showMessage('Transfer successful!');
            closeModal('transferModal');
            transferForm.reset();
            loadAccounts();
        } catch (error) {
            console.error('Error processing transfer:', error);
            showMessage('Transfer failed: ' + error.message, true);
        }
    }
    
    // Make functions available globally for inline event handlers
    window.viewAccountDetails = async function(accountNumber) {
        try {
            const account = await fetchData(`/BankingSystem/api/accounts/${accountNumber}`);
            
            let html = `
                <div class="account-details">
                    <h2>Account Details</h2>
                    <div class="detail-group">
                        <span class="detail-label">Account Number:</span>
                        <span class="detail-value">${account.accountNumber}</span>
                    </div>
                    <div class="detail-group">
                        <span class="detail-label">Account Type:</span>
                        <span class="detail-value">${account.accountType}</span>
                    </div>
                    <div class="detail-group">
                        <span class="detail-label">Balance:</span>
                        <span class="detail-value">$${account.balance.toFixed(2)}</span>
                    </div>
                    <div class="detail-group">
                        <span class="detail-label">Opened On:</span>
                        <span class="detail-value">${new Date(account.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div class="actions">
                        <button onclick="window.viewAccountTransactions('${account.accountNumber}')">View Transactions</button>
                        <button onclick="window.loadAccounts()">Back to Accounts</button>
                    </div>
                </div>
            `;
            
            mainContent.innerHTML = html;
        } catch (error) {
            console.error('Error loading account details:', error);
            showMessage('Failed to load account details', true);
        }
    };
    
    window.viewAccountTransactions = async function(accountNumber) {
        try {
            const transactions = await fetchData(`/BankingSystem/api/accounts/${accountNumber}/transactions`);
            
            let html = `
                <h2>Transactions for Account: ${accountNumber}</h2>
                <div class="transactions-list">
            `;
            
            if (!transactions || transactions.length === 0) {
                html += '<p>No transactions found for this account.</p>';
            } else {
                transactions.forEach(transaction => {
                    const isCredit = transaction.transactionType === 'DEPOSIT' || 
                                   (transaction.transactionType === 'TRANSFER' && 
                                    !transaction.description.includes('to'));
                    
                    const transactionDiv = document.createElement('div');
                    transactionDiv.className = `transaction ${isCredit ? 'credit' : 'debit'}`;
                    
                    html += `
                        <div class="transaction ${isCredit ? 'credit' : 'debit'}">
                            <div class="transaction-details">
                                <div class="transaction-description">${transaction.description}</div>
                                <div class="transaction-date">${new Date(transaction.transactionDate).toLocaleString()}</div>
                            </div>
                            <div class="transaction-amount">
                                ${isCredit ? '+' : '-'}$${parseFloat(transaction.amount).toFixed(2)}
                            </div>
                        </div>
                    `;
                });
            }
            
            html += `
                </div>
                <div class="actions" style="margin-top: 20px;">
                    <button onclick="window.loadAccounts()">Back to Accounts</button>
                </div>
            `;
            
            mainContent.innerHTML = html;
        } catch (error) {
            console.error('Error loading transactions:', error);
            showMessage('Failed to load transactions', true);
        }
    };
    
    async function loadTransactions() {
        const accountNumber = document.getElementById('transactionsAccount').value;
        
        if (!accountNumber) {
            showMessage('Please enter an account number', true);
            return;
        }
        
        try {
            const transactions = await fetchData(`/BankingSystem/api/accounts/${accountNumber}/transactions`);
            const transactionsList = document.getElementById('transactionsList');
            transactionsList.innerHTML = '';
            
            if (!transactions || transactions.length === 0) {
                transactionsList.innerHTML = '<p>No transactions found for this account.</p>';
                return;
            }
            
            transactions.forEach(transaction => {
                const isCredit = transaction.transactionType === 'DEPOSIT' || 
                               (transaction.transactionType === 'TRANSFER' && 
                                !transaction.description.includes('to'));
                
                const transactionDiv = document.createElement('div');
                transactionDiv.className = `transaction ${isCredit ? 'credit' : 'debit'}`;
                
                transactionDiv.innerHTML = `
                    <div class="transaction-details">
                        <div class="transaction-description">${transaction.description}</div>
                        <div class="transaction-date">${new Date(transaction.transactionDate).toLocaleString()}</div>
                    </div>
                    <div class="transaction-amount">
                        ${isCredit ? '+' : '-'}$${parseFloat(transaction.amount).toFixed(2)}
                    </div>
                `;
                
                transactionsList.appendChild(transactionDiv);
            });
        } catch (error) {
            console.error('Error loading transactions:', error);
            showMessage('Failed to load transactions: ' + error.message, true);
        }
    }
    
    // Initialize the page
    loadAccounts();
});
