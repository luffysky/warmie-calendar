import WidgetKit
import SwiftUI
struct TimeBoxEntry: TimelineEntry { let date: Date }
struct TimeBoxProvider: TimelineProvider {
    func placeholder(in context: Context) -> TimeBoxEntry { TimeBoxEntry(date: .now) }
    func getSnapshot(in context: Context, completion: @escaping (TimeBoxEntry) -> Void) { completion(TimeBoxEntry(date: .now)) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<TimeBoxEntry>) -> Void) {
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "Asia/Shanghai")!
        let next = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: .now)) ?? Date().addingTimeInterval(3600)
        completion(Timeline(entries: [TimeBoxEntry(date: .now), TimeBoxEntry(date: next)], policy: .after(next.addingTimeInterval(60))))
    }
}
struct TimeBoxWidgetView: View {
    let entry: TimeBoxEntry
    @Environment(\.widgetFamily) var family
    private func format(_ pattern: String) -> String {
        let f = DateFormatter(); f.locale = Locale(identifier: "zh_CN"); f.timeZone = TimeZone(identifier: "Asia/Shanghai"); f.dateFormat = pattern; return f.string(from: entry.date)
    }
    private var lunar: String {
        let f = DateFormatter(); f.locale = Locale(identifier: "zh_CN"); f.calendar = Calendar(identifier: .chinese); f.timeZone = TimeZone(identifier: "Asia/Shanghai"); f.dateFormat = "MMMMd"; return "农历 " + f.string(from: entry.date)
    }
    var body: some View {
        HStack(spacing: 9) {
            VStack(alignment: .leading, spacing: 3) {
                Text("TIMEBOX").font(.system(size: 10, weight: .medium)).tracking(2)
                Text(format("dd")).font(.system(size: family == .systemSmall ? 42 : 54, weight: .thin, design: .rounded))
                Text(format("M月 · EEEE")).font(.caption2)
                Text(lunar).font(.caption2)
            }
            Spacer(minLength: 0)
            if family != .accessoryRectangular { Image(systemName: "cat.fill").font(.system(size: family == .systemSmall ? 27 : 48)).foregroundStyle(Color(red: 0.98, green: 0.82, blue: 0.77)) }
        }
        .foregroundStyle(Color(red: 1, green: 0.94, blue: 0.87))
        .containerBackground(for: .widget) { LinearGradient(colors: [Color(red: 0.21, green: 0.14, blue: 0.28),Color(red: 0.43, green: 0.28, blue: 0.40)], startPoint: .topLeading, endPoint: .bottomTrailing) }
        .widgetURL(URL(string: "https://timebox.snowrealm.pet/"))
    }
}
@main struct TimeBoxWidget: Widget {
    let kind = "TimeBoxDate"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TimeBoxProvider()) { TimeBoxWidgetView(entry: $0) }
        .configurationDisplayName("时光宝盒").description("北京日期与农历。")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}
