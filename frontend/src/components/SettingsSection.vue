<template>
  <div class="settings-section">
    <h2>Settings</h2>
    
    <div class="settings-menu">
      <button 
        v-for="menuItem in menuItems" 
        :key="menuItem.id"
        @click="selectMenuItem(menuItem.id)"
        :class="{ active: currentMenuItem === menuItem.id }"
      >
        {{ menuItem.label }}
      </button>
    </div>

    <div class="settings-content">
      <CategoryManagement v-if="currentMenuItem === 'categories'" />
      <div v-else-if="currentMenuItem === 'general'" class="general-settings">
        <h3>General Settings</h3>
        <p>General settings will be available soon.</p>
      </div>
    </div>
  </div>
</template>

<script>
import CategoryManagement from './CategoryManagement.vue';

export default {
  data() {
    return {
      menuItems: [
        { id: 'categories', label: 'Categories' },
        { id: 'general', label: 'General' }
      ],
      currentMenuItem: 'categories'
    };
  },
  methods: {
    selectMenuItem(itemId) {
      this.currentMenuItem = itemId;
    }
  },
  components: {
    CategoryManagement
  }
};
</script>

<style scoped>
.settings-section {
  padding: 20px;
}

.settings-section h2 {
  color: #967B6B;
  margin-bottom: 20px;
  text-align: center;
}

.settings-menu {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
}

.settings-menu button {
  padding: 10px 20px;
  background-color: #F9E6C0;
  border: 2px solid #967B6B;
  color: #967B6B;
  cursor: pointer;
  border-radius: 5px;
  font-weight: bold;
}

.settings-menu button.active {
  background-color: #967B6B;
  color: white;
}

.settings-menu button:hover:not(.active) {
  background-color: #E0C99E;
}

.settings-content {
  background: #F9E6C0;
  padding: 20px;
  border-radius: 10px;
  border: 2px solid #967B6B;
}

.general-settings {
  text-align: center;
  color: #666;
}

.general-settings h3 {
  color: #967B6B;
  margin-bottom: 15px;
}
</style>