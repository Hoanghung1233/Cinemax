using System.Collections.Concurrent;
using System.Text;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using MQTTnet;
using MQTTnet.Client;

namespace cinema_backend.Services;

public sealed class RoomLightMqttService : BackgroundService
{
    private readonly IConfiguration configuration;
    private readonly ILogger<RoomLightMqttService> logger;
    private readonly IMqttClient client;
    private readonly ConcurrentDictionary<short, string> states = new();

    public RoomLightMqttService(IConfiguration configuration, ILogger<RoomLightMqttService> logger)
    {
        this.configuration = configuration;
        this.logger = logger;
        client = new MqttFactory().CreateMqttClient();
        client.ApplicationMessageReceivedAsync += message =>
        {
            var parts = message.ApplicationMessage.Topic.Split('/');
            if (parts.Length == 5 && parts[0] == "cinemax" && parts[1] == "room" &&
                short.TryParse(parts[2], out var roomId) && parts[3] == "light" && parts[4] == "status")
            {
                var payload = message.ApplicationMessage.PayloadSegment;
                var value = payload.Array == null ? "" : Encoding.UTF8.GetString(payload.Array, payload.Offset, payload.Count);
                if (value is "ON" or "OFF") states[roomId] = value;
            }
            return Task.CompletedTask;
        };
    }

    public bool IsConnected => client.IsConnected;

    public string GetState(short roomId) => states.TryGetValue(roomId, out var state) ? state : "UNKNOWN";

    public async Task SetStateAsync(short roomId, string state, CancellationToken cancellationToken)
    {
        if (state is not ("ON" or "OFF")) throw new ArgumentException("Trạng thái đèn chỉ nhận ON hoặc OFF.");
        if (!client.IsConnected) throw new InvalidOperationException("Chưa kết nối được MQTT Broker. Hãy kiểm tra Mosquitto và Room Light Device.");
        var message = new MqttApplicationMessageBuilder()
            .WithTopic($"cinemax/room/{roomId}/light/set")
            .WithPayload(state)
            .WithRetainFlag(false)
            .Build();
        await client.PublishAsync(message, cancellationToken);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var host = configuration["Mqtt:Host"] ?? "localhost";
        var port = configuration.GetValue("Mqtt:Port", 1883);
        var options = new MqttClientOptionsBuilder()
            .WithClientId($"CINEMAX_API_{Guid.NewGuid():N}")
            .WithTcpServer(host, port)
            .WithCleanSession()
            .Build();

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                if (!client.IsConnected)
                {
                    await client.ConnectAsync(options, stoppingToken);
                    var subscription = new MqttClientSubscribeOptionsBuilder()
                        .WithTopicFilter(filter => filter
                            .WithTopic("cinemax/room/+/light/status")
                            .WithQualityOfServiceLevel(MQTTnet.Protocol.MqttQualityOfServiceLevel.AtLeastOnce))
                        .Build();
                    await client.SubscribeAsync(subscription, stoppingToken);
                    logger.LogInformation("Connected to MQTT broker {Host}:{Port}", host, port);
                }
                await Task.Delay(TimeSpan.FromSeconds(2), stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "MQTT connection unavailable; retrying shortly.");
                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
        }
    }

    public override async Task StopAsync(CancellationToken cancellationToken)
    {
        await base.StopAsync(cancellationToken);
        if (client.IsConnected) await client.DisconnectAsync(new MqttClientDisconnectOptions(), cancellationToken);
        client.Dispose();
    }
}
