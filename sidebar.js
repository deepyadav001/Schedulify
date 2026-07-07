const sidebarButtons = document.querySelectorAll('.sidebar-btn');
  const content = document.getElementById('content');

  // Data stores for each entity
  const dataStore = {
    classrooms: [],
    batches: [],
    subjects: [],
    faculties: [],
    leaves: [],
    fixedSlots: []
  };

  // Column definitions for tables & forms
  const entityDefs = {
    classrooms: {
      label: 'Classroom',
      columns: ['Name', 'Capacity'],
      fields: [
        {name: 'name', placeholder: 'Room Name', type: 'text'},
        {name: 'capacity', placeholder: 'Capacity', type: 'number'}
      ]
    },
    batches: {
      label: 'Batch',
      columns: ['Name', 'Students'],
      fields: [
        {name: 'name', placeholder: 'Batch Name', type: 'text'},
        {name: 'students', placeholder: 'Number of Students', type: 'number'}
      ]
    },
    subjects: {
      label: 'Subject',
      columns: ['Code', 'Name'],
      fields: [
        {name: 'code', placeholder: 'Subject Code', type: 'text'},
        {name: 'name', placeholder: 'Subject Name', type: 'text'}
      ]
    },
    faculties: {
      label: 'Faculty',
      columns: ['Name', 'Specialization'],
      fields: [
        {name: 'name', placeholder: 'Faculty Name', type: 'text'},
        {name: 'specialization', placeholder: 'Specialization', type: 'text'}
      ]
    },
    leaves: {
      label: 'Leave',
      columns: ['Faculty', 'Start Date', 'End Date'],
      fields: [
        {name: 'faculty', placeholder: 'Faculty Name', type: 'text'},
        {name: 'start', placeholder: 'Start Date', type: 'text'},
        {name: 'end', placeholder: 'End Date', type: 'text'}
      ]
    },
    fixedSlots: {
      label: 'Fixed Slot',
      columns: ['Day', 'Time', 'Subject'],
      fields: [
        {name: 'day', placeholder: 'Day', type: 'text'},
        {name: 'time', placeholder: 'Time Slot', type: 'text'},
        {name: 'subject', placeholder: 'Subject', type: 'text'}
      ]
    }
  };

  // Store currently edited item index per entity (for edit mode)
  let editIndex = null;

  // Render table + form for an entity
  function renderEntity(entity) {
    const def = entityDefs[entity];
    const items = dataStore[entity];
    editIndex = null;

    let html = '';

    // Add form header
    html += `<h2>${def.label} Management</h2>`;

    // Form
    html += `<form id="entityForm" aria-label="Add or Edit ${def.label} Form">`;
    def.fields.forEach(field => {
      html += `<input type="${field.type}" name="${field.name}" placeholder="${field.placeholder}" required />`;
    });
    html += `<button type="submit">Add ${def.label}</button>`;
    html += '</form>';

    // Data table
    if(items.length === 0) {
      html += `<p style="margin-top:20px; font-style: italic; color: #666;">No ${def.label.toLowerCase()} entries added yet.</p>`;
    } else {
      html += '<table aria-label="' + def.label + ' table">';
      html += '<thead><tr>';
      def.columns.forEach(col => {
        html += `<th>${col}</th>`;
      });
      html += '<th>Actions</th></tr></thead><tbody>';

      items.forEach((item, idx) => {
        html += '<tr>';
        def.fields.forEach(field => {
          html += `<td>${item[field.name]}</td>`;
        });
        html += `<td>
          <button class="action-btn edit" data-idx="${idx}" aria-label="Edit ${def.label} ${idx+1}">Edit</button>
          <button class="action-btn delete" data-idx="${idx}" aria-label="Delete ${def.label} ${idx+1}">Delete</button>
          </td>`;
        html += '</tr>';
      });
      html += '</tbody></table>';
    }
    content.innerHTML = html;

    // Add form event listener
    const form = document.getElementById('entityForm');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const formData = new FormData(form);
      const obj = {};
      def.fields.forEach(f => {
        obj[f.name] = formData.get(f.name).trim();
      });

      if(editIndex !== null) {
        // Edit existing
        dataStore[entity][editIndex] = obj;
        editIndex = null;
        form.querySelector('button').textContent = `Add ${def.label}`;
      } else {
        // Add new
        dataStore[entity].push(obj);
      }
      renderEntity(entity);
    });

    // Edit & Delete buttons binding
    content.querySelectorAll('.action-btn.edit').forEach(btn => {
      btn.addEventListener('click', () => {
        editIndex = parseInt(btn.dataset.idx, 10);
        const item = dataStore[entity][editIndex];
        def.fields.forEach(field => {
          form.elements[field.name].value = item[field.name];
        });
        form.querySelector('button').textContent = `Update ${def.label}`;
        form.elements[def.fields[0].name].focus();
      });
    });
    content.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        if(confirm(`Delete this ${def.label}?`)) {
          dataStore[entity].splice(idx, 1);
          if(editIndex === idx) {
            editIndex = null;
          }
          renderEntity(entity);
        }
      });
    });
  }

  // Sidebar navigation event
  const buttons = document.querySelectorAll('.sidebar-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderEntity(btn.dataset.tab);
    });
  });

  // Initial render the default active tab
  renderEntity('classrooms');

  function sendUpdateToParent(action, entity, data) {
  if(window.parent) {
    window.parent.postMessage({source: 'sidebar', action, entity, data}, '*');
  }
}
// Call this function inside your add, update, delete logic in renderEntity form submit and buttons handlers:

// Example snippet inside form submit handler AFTER data updated:
sendUpdateToParent('updateAll', entity, dataStore[entity]);

// Example inside delete button handler AFTER deletion:
sendUpdateToParent('updateAll', entity, dataStore[entity]);
