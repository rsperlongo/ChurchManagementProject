import { MetricsService } from './metrics.service';

describe('MetricsService', () => {
  it('exposes HTTP request counters and duration histograms', async () => {
    const service = new MetricsService();
    service.recordRequest('GET', '/api/v1/health', 200, 0.025);

    const metrics = await service.getMetrics();

    expect(metrics.contentType).toContain('text/plain');
    expect(metrics.body).toContain('church_api_http_requests_total');
    expect(metrics.body).toContain('church_api_http_request_duration_seconds');
    expect(metrics.body).toContain('status_code="200"');
  });
});
