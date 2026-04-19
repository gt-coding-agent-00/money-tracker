<template>
  <div class="category-management">
    <h2>Category Management</h2>
    
    <!-- Add Category Form -->
    <div class="add-category-form">
      <h3>Add New Category</h3>
      <form @submit.prevent="addCategory">
        <div class="form-group">
          <input 
            type="text" 
            v-model="newCategoryName" 
            placeholder="Enter category name"
            maxlength="50"
            required
          />
          <button type="submit">Add Category</button>
        </div>
        <div v-if="error" class="error-message">{{ error }}</div>
      </form>
    </div>

    <!-- Categories List -->
    <div class="categories-list">
      <h3>Your Categories</h3>
      <div v-if="loading" class="loading">Loading categories...</div>
      <div v-else-if="categories.length === 0" class="no-categories">
        No categories found. Add your first category above!
      </div>
      <div v-else class="category-cards">
        <div 
          v-for="category in categories" 
          :key="category.id" 
          class="category-card"
        >
          <div class="category-name">
            {{ category.name }}
          </div>
          <div class="category-actions">
            <button 
              @click="editCategory(category)" 
              class="edit-btn"
              title="Edit category"
            >
              ✏️
            </button>
            <button 
              @click="deleteCategory(category)" 
              :disabled="category.inUse"
              :title="category.inUse ? 'Cannot delete: category is in use' : 'Delete category'"
              class="delete-btn"
              :class="{ 'disabled': category.inUse }"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Category Modal -->
    <div v-if="editingCategory" class="modal-overlay">
      <div class="modal-content">
        <h3>Edit Category</h3>
        <form @submit.prevent="saveEditedCategory">
          <div class="form-group">
            <input 
              type="text" 
              v-model="editingCategory.name" 
              placeholder="Enter category name"
              maxlength="50"
              required
            />
          </div>
          <div class="modal-buttons">
            <button type="submit">Save</button>
            <button type="button" @click="cancelEdit">Cancel</button>
          </div>
          <div v-if="editError" class="error-message">{{ editError }}</div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Dialog -->
    <div v-if="categoryToDelete" class="modal-overlay">
      <div class="modal-content">
        <h3>Confirm Deletion</h3>
        <p>Are you sure you want to delete the category "{{ categoryToDelete.name }}"?</p>
        <p v-if="categoryToDelete.inUse" class="warning">
          ⚠️ This category is currently used by {{ categoryToDelete.usageCount }} transactions. 
          You cannot delete it until those transactions are reassigned.
        </p>
        <div class="modal-buttons">
          <button 
            @click="confirmDeleteCategory" 
            :disabled="categoryToDelete.inUse"
            :class="{ 'disabled': categoryToDelete.inUse }"
          >
            Delete
          </button>
          <button @click="cancelDelete">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      categories: [],
      newCategoryName: '',
      editingCategory: null,
      categoryToDelete: null,
      loading: false,
      error: '',
      editError: '',
      usageCache: {}
    };
  },
  methods: {
    async fetchCategories() {
      this.loading = true;
      try {
        const response = await fetch('http://localhost:5000/categories', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.statusText}`);
        }

        const categories = await response.json();
        
        // Check usage for each category
        const categoriesWithUsage = await Promise.all(
          categories.map(async (category) => {
            if (this.usageCache[category.id] !== undefined) {
              return { ...category, ...this.usageCache[category.id] };
            }
            
            try {
              const usageResponse = await fetch(`http://localhost:5000/categories/${category.id}/usage`, {
                method: 'GET',
                headers: {
                  'Content-Type': 'application/json',
                },
              });
              
              if (usageResponse.ok) {
                const usageData = await usageResponse.json();
                this.usageCache[category.id] = usageData;
                return { ...category, ...usageData };
              }
            } catch (usageError) {
              console.warn('Failed to fetch usage for category', category.id, usageError);
            }
            
            return { ...category, inUse: false, usageCount: 0 };
          })
        );

        this.categories = categoriesWithUsage;
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        this.error = 'Failed to load categories. Please try again.';
      } finally {
        this.loading = false;
      }
    },

    async addCategory() {
      if (!this.newCategoryName.trim()) {
        this.error = 'Category name cannot be empty';
        return;
      }

      try {
        const response = await fetch('http://localhost:5000/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: this.newCategoryName.trim() }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to add category');
        }

        const newCategory = await response.json();
        this.categories.push({ ...newCategory, inUse: false, usageCount: 0 });
        this.newCategoryName = '';
        this.error = '';
        
        // Show success message
        alert('Category added successfully!');
      } catch (error) {
        console.error('Failed to add category:', error);
        this.error = error.message || 'Failed to add category. Please try again.';
      }
    },

    editCategory(category) {
      this.editingCategory = { ...category };
      this.editError = '';
    },

    async saveEditedCategory() {
      if (!this.editingCategory.name.trim()) {
        this.editError = 'Category name cannot be empty';
        return;
      }

      try {
        const response = await fetch(`http://localhost:5000/categories/${this.editingCategory.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: this.editingCategory.name.trim() }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update category');
        }

        const updatedCategory = await response.json();
        
        // Update the category in our list
        const index = this.categories.findIndex(c => c.id === updatedCategory.id);
        if (index !== -1) {
          this.categories[index] = { 
            ...updatedCategory, 
            inUse: this.categories[index].inUse,
            usageCount: this.categories[index].usageCount
          };
        }
        
        this.editingCategory = null;
        this.editError = '';
        
        // Show success message
        alert('Category updated successfully!');
      } catch (error) {
        console.error('Failed to update category:', error);
        this.editError = error.message || 'Failed to update category. Please try again.';
      }
    },

    cancelEdit() {
      this.editingCategory = null;
      this.editError = '';
    },

    deleteCategory(category) {
      this.categoryToDelete = category;
    },

    async confirmDeleteCategory() {
      if (this.categoryToDelete.inUse) {
        return; // Shouldn't happen due to disabled button, but just in case
      }

      try {
        const response = await fetch(`http://localhost:5000/categories/${this.categoryToDelete.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to delete category');
        }

        // Remove from our list
        this.categories = this.categories.filter(c => c.id !== this.categoryToDelete.id);
        this.categoryToDelete = null;
        
        // Clear usage cache
        delete this.usageCache[this.categoryToDelete.id];
        
        // Show success message
        alert('Category deleted successfully!');
      } catch (error) {
        console.error('Failed to delete category:', error);
        alert(error.message || 'Failed to delete category. Please try again.');
      }
    },

    cancelDelete() {
      this.categoryToDelete = null;
    }
  },

  mounted() {
    this.fetchCategories();
  }
};
</script>

<style scoped>
.category-management {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.category-management h2 {
  color: #967B6B;
  margin-bottom: 20px;
  text-align: center;
}

.add-category-form {
  background: #F9E6C0;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
  border: 2px solid #967B6B;
}

.add-category-form h3 {
  margin-top: 0;
  color: #967B6B;
  margin-bottom: 15px;
}

.form-group {
  display: flex;
  gap: 10px;
}

.form-group input {
  flex: 1;
  padding: 10px;
  border: none;
  border-bottom: 3px solid #967B6B;
  font-size: 16px;
  background-color: #E0C99E;
  border-radius: 5px;
}

.form-group input:focus {
  outline: none;
  background-color: #E0C99E;
}

.form-group button {
  padding: 10px 20px;
  background-color: #967B6B;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

.form-group button:hover {
  background-color: #8a6a5a;
}

.error-message {
  color: #d32f2f;
  margin-top: 10px;
  font-size: 14px;
}

.categories-list h3 {
  color: #967B6B;
  margin-bottom: 15px;
}

.loading, .no-categories {
  text-align: center;
  padding: 20px;
  color: #666;
}

.category-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 15px;
}

.category-card {
  background: #F9E6C0;
  border: 2px solid #967B6B;
  border-radius: 10px;
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.category-name {
  font-weight: bold;
  color: #967B6B;
  flex: 1;
}

.category-actions {
  display: flex;
  gap: 5px;
}

.category-actions button {
  width: 30px;
  height: 30px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 14px;
  border-radius: 5px;
  transition: background-color 0.2s;
}

.category-actions button:hover {
  background-color: rgba(150, 123, 107, 0.1);
}

.delete-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.delete-btn.disabled:hover {
  background-color: transparent;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: #E0C99E;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 90%;
  max-width: 500px;
  border: 2px solid #967B6B;
}

.modal-content h3 {
  margin-top: 0;
  color: #967B6B;
  margin-bottom: 15px;
}

.modal-content p {
  margin-bottom: 15px;
  line-height: 1.5;
}

.warning {
  color: #d32f2f;
  font-weight: bold;
}

.modal-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.modal-buttons button {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

.modal-buttons button:first-child {
  background-color: #d32f2f;
  color: white;
}

.modal-buttons button:first-child:hover {
  background-color: #b71c1c;
}

.modal-buttons button:first-child.disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.modal-buttons button:last-child {
  background-color: #967B6B;
  color: white;
}

.modal-buttons button:last-child:hover {
  background-color: #8a6a5a;
}
</style>