    document.addEventListener('DOMContentLoaded', () => {
      const toggleButton = document.getElementById('theme-toggle');
      const body = document.body;
      const themeKey = 'websiteTheme';

      /**
      * Set the initial theme based on local storage or system preference.
      */
      function initializeTheme() {
          const storedTheme = localStorage.getItem(themeKey);

          // Check for stored preference
          if (storedTheme) {
              body.className = storedTheme;
          } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
              // Check for system-level dark mode preference if no local storage
              body.className = 'dark-theme';
          } else {
              // Default theme
              body.className = 'light-theme';
          }
      }

      /**
      * Toggles the theme between light and dark.
      */
      function toggleTheme() {
          if (body.classList.contains('light-theme')) {
              body.classList.replace('light-theme', 'dark-theme');
              localStorage.setItem(themeKey, 'dark-theme');
          } else {
              body.classList.replace('dark-theme', 'light-theme');
              localStorage.setItem(themeKey, 'light-theme');
          }
      }

      // Initialize the theme when the page loads
      initializeTheme();

      // Attach the toggle function to the button
      toggleButton.addEventListener('click', toggleTheme);
  });

// Note: The main page binds #theme-toggle inside DOMContentLoaded above.