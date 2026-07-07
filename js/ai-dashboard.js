// Minimal AI Dashboard class to fetch insights and recommendations from backend
(function () {
  if (window.AIDashboard) return;

  class AIDashboard {
    constructor() {
      this.recommendations = [];
      this.insights = [];
    }

    async init() {
      await Promise.all([
        this.loadInsights(),
        this.loadRecommendations(),
      ]);
      this.renderInsights();
      this.renderRecommendations();
    }

    async loadInsights() {
      try {
        const data = await window.apiService.request('/ai/analyze-schedule');
        this.insights = data && data.insights ? data.insights : [];
      } catch (e) {
        this.insights = [];
      }
    }

    async loadRecommendations() {
      try {
        const data = await window.apiService.request('/ai/recommendations');
        this.recommendations = data && data.recommendations ? data.recommendations : [];
      } catch (e) {
        this.recommendations = [];
      }
    }

    renderInsights() {
      const container = document.getElementById('ai-insights');
      if (!container) return;
      if (!this.insights.length) {
        container.innerHTML = '<div class="loading">No insights available</div>';
        return;
      }
      container.innerHTML = this.insights.map(i => {
        const title = i.title || 'Insight';
        const value = typeof i.value !== 'undefined' ? i.value : '';
        return `<div class="recommendation-card"><strong>${title}</strong><div>${value}</div></div>`;
      }).join('');
    }

    renderRecommendations() {
      const container = document.getElementById('ai-recommendations');
      if (!container) return;
      if (!this.recommendations.length) {
        container.innerHTML = '<div class="loading">No recommendations yet</div>';
        return;
      }
      container.innerHTML = this.recommendations.map(r => {
        const title = r.title || 'Recommendation';
        const priority = (r.priority || 'medium').toLowerCase();
        const desc = r.description || '';
        return `<div class="recommendation-card ${priority}"><div class="priority-badge ${priority}">${priority}</div><strong>${title}</strong><div>${desc}</div></div>`;
      }).join('');
    }

    async generateOptimalTimetable() {
      try {
        const data = await window.apiService.request('/ai/generate', { method: 'POST' });
        alert(data && data.message ? data.message : 'Requested generation');
      } catch (e) {
        alert('Failed to generate');
      }
    }

    async autoResolveConflicts() {
      try {
        const data = await window.apiService.request('/ai/resolve-conflicts', { method: 'POST' });
        alert(data && data.message ? data.message : 'Requested conflict resolution');
      } catch (e) {
        alert('Failed to resolve');
      }
    }

    async autoOptimize() {
      try {
        const data = await window.apiService.request('/ai/optimize', { method: 'POST' });
        alert(data && data.message ? data.message : 'Requested optimization');
      } catch (e) {
        alert('Failed to optimize');
      }
    }
  }

  window.AIDashboard = AIDashboard;
})();


