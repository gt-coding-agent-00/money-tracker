module.exports = (sequelize, DataTypes) => {
    const Category = sequelize.define('Category', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          len: [1, 50],
          is: /^[a-zA-Z0-9\s\-_]+$/
        }
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'created_at'
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        onUpdate: DataTypes.NOW,
        field: 'updated_at'
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
      }
    },{
      tableName: 'categories',
      timestamps: false,
      hooks: {
        beforeUpdate: (category) => {
          category.updated_at = new Date();
        }
      }
    });
  
    return Category;
  };