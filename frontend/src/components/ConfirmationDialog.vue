<template>
  <div v-if="visible" class="dialog-overlay" @click="handleOverlayClick" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
    <div class="dialog-container" @keydown.esc="cancel" @keydown.enter="confirm">
      <div class="dialog-header">
        <h2 id="dialog-title">Confirm Delete</h2>
      </div>
      
      <div class="dialog-body">
        <p>Are you sure you want to delete this transaction?</p>
        
        <div class="transaction-details">
          <div class="detail-row">
            <span class="detail-label">Amount:</span>
            <span class="detail-value" :class="amountClass">{{ formattedAmount }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Date:</span>
            <span class="detail-value">{{ formattedDate }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Description:</span>
            <span class="detail-value">{{ transaction?.description || 'N/A' }}</span>
          </div>
          <div class="detail-row" v-if="transaction?.category">
            <span class="detail-label">Category:</span>
            <span class="detail-value">{{ transaction.category.category }}</span>
          </div>
          <div class="detail-row" v-if="transaction?.fromAccount || transaction?.toAccount">
            <span class="detail-label">Account:</span>
            <span class="detail-value">{{ accountInfo }}</span>
          </div>
        </div>
      </div>
      
      <div class="dialog-footer">
        <button 
          class="btn-cancel" 
          @click="cancel" 
          :disabled="isLoading"
          ref="cancelButton"
        >
          Cancel
        </button>
        <button 
          class="btn-confirm" 
          @click="confirm" 
          :disabled="isLoading"
          ref="confirmButton"
        >
          <span v-if="isLoading" class="loading-spinner"></span>
          <span v-else>Delete</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfirmationDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    transaction: {
      type: Object,
      default: null
    },
    isLoading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['confirm', 'cancel'],
  computed: {
    formattedAmount() {
      if (!this.transaction) return '0';
      return Number(this.transaction.amount).toFixed(2);
    },
    amountClass() {
      if (!this.transaction) return '';
      if (this.transaction.trtype_id == 1) return 'amount-income';
      if (this.transaction.trtype_id == 2) return 'amount-expense';
      return 'amount-transfer';
    },
    formattedDate() {
      if (!this.transaction?.tr_date) return 'N/A';
      return this.transaction.tr_date.split('T')[0];
    },
    accountInfo() {
      if (!this.transaction) return 'N/A';
      if (this.transaction.trtype_id == 1 && this.transaction.toAccount) {
        return `To: ${this.transaction.toAccount.account_name}`;
      }
      if (this.transaction.trtype_id == 2 && this.transaction.fromAccount) {
        return `From: ${this.transaction.fromAccount.account_name}`;
      }
      if (this.transaction.trtype_id == 3 && this.transaction.fromAccount && this.transaction.toAccount) {
        return `${this.transaction.fromAccount.account_name} → ${this.transaction.toAccount.account_name}`;
      }
      return 'N/A';
    }
  },
  methods: {
    confirm() {
      if (!this.isLoading) {
        this.$emit('confirm');
      }
    },
    cancel() {
      if (!this.isLoading) {
        this.$emit('cancel');
      }
    },
    handleOverlayClick(event) {
      if (event.target === event.currentTarget) {
        this.cancel();
      }
    },
    focusConfirmButton() {
      this.$nextTick(() => {
        if (this.$refs.confirmButton) {
          this.$refs.confirmButton.focus();
        }
      });
    }
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.focusConfirmButton();
      }
    }
  }
};
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.2s ease-out;
}

.dialog-container {
  background: white;
  border-radius: 15px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideIn 0.3s ease-out;
}

.dialog-header {
  padding: 20px;
  border-bottom: 2px solid #F9E6C0;
  background-color: #967B6B;
  color: white;
  border-radius: 15px 15px 0 0;
}

.dialog-header h2 {
  margin: 0;
  font-size: 24px;
}

.dialog-body {
  padding: 20px;
}

.dialog-body p {
  margin: 0 0 20px 0;
  font-size: 16px;
  color: #333;
}

.transaction-details {
  background-color: #F9E6C0;
  border-radius: 10px;
  padding: 15px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(150, 123, 107, 0.2);
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  font-weight: bold;
  color: #967B6B;
  font-size: 14px;
}

.detail-value {
  color: #333;
  font-size: 14px;
}

.amount-income {
  color: blue;
  font-weight: bold;
}

.amount-expense {
  color: red;
  font-weight: bold;
}

.amount-transfer {
  color: black;
  font-weight: bold;
}

.dialog-footer {
  padding: 20px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  border-top: 2px solid #F9E6C0;
}

.btn-cancel,
.btn-confirm {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: bold;
  min-width: 100px;
}

.btn-cancel {
  background-color: #e0e0e0;
  color: #333;
}

.btn-cancel:hover:not(:disabled) {
  background-color: #d0d0d0;
}

.btn-confirm {
  background-color: #dc3545;
  color: white;
}

.btn-confirm:hover:not(:disabled) {
  background-color: #c82333;
}

.btn-cancel:disabled,
.btn-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-confirm:focus,
.btn-cancel:focus {
  outline: 2px solid #967B6B;
  outline-offset: 2px;
}

.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Mobile responsiveness */
@media (max-width: 480px) {
  .dialog-container {
    width: 95%;
    max-height: 95vh;
  }
  
  .dialog-header h2 {
    font-size: 20px;
  }
  
  .dialog-body {
    padding: 15px;
  }
  
  .detail-row {
    flex-direction: column;
    gap: 5px;
  }
  
  .detail-label {
    font-size: 12px;
  }
  
  .detail-value {
    font-size: 13px;
  }
  
  .dialog-footer {
    flex-direction: column;
    padding: 15px;
  }
  
  .btn-cancel,
  .btn-confirm {
    width: 100%;
    min-width: auto;
  }
}
</style>
