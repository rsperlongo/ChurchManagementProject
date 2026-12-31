import { useMicrosoftOpenTelemetry } from '@microsoft/opentelemetry';

const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;

if (connectionString) {
  useMicrosoftOpenTelemetry({
    azureMonitor: {
      azureMonitorExporterOptions: {
        connectionString,
      },
    },
    tracesPerSecond: 5,
  });
}
