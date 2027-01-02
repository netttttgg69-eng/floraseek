// Run through npm run test:webkit after a production build.
import AppKit
import WebKit

func fail(_ message: String) -> Never {
    print("Failed:", message)
    exit(1)
}

guard CommandLine.arguments.count == 2, let port = UInt16(CommandLine.arguments[1]) else {
    fail("Missing loopback port")
}
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let config = WKWebViewConfiguration()
config.websiteDataStore = .nonPersistent()
let web = WKWebView(frame: CGRect(x: 0, y: 0, width: 1280, height: 900), configuration: config)

@MainActor
func check(_ path: String, ready: String) async throws {
    let url = "http://127.0.0.1:\(port)" + path
    web.pageZoom = 1
    web.load(URLRequest(url: URL(string: url)!))
    var loaded = false
    for _ in 0..<150 {
        try await Task.sleep(nanoseconds: 100_000_000)
        if web.isLoading { continue }
        let mounted = "location.href === '\(url)' && !!document.querySelector('\(ready)')"
        if try await web.evaluateJavaScript(mounted) as? Bool == true {
            loaded = true
            break
        }
    }
    guard loaded else { fail("Could not open " + path) }
    for zoom in [1.0, 2.0, 4.0] {
        web.pageZoom = zoom
        try await Task.sleep(nanoseconds: 180_000_000)
        let sizes = "[innerWidth, document.documentElement.scrollWidth, document.querySelectorAll('main h1').length]"
        guard let layout = try await web.evaluateJavaScript(sizes) as? [Int],
              layout[0] == Int(1280 / zoom), layout[1] <= layout[0] + 1, layout[2] == 1
        else { fail("Check heading and reflow at \(zoom)x on \(path)") }
    }
    if path.contains("/plants/") {
        let photo = "document.querySelector('.profile-photo img')"
        let decoded = try await web.callAsyncJavaScript(
            "const photo = \(photo); await photo.decode(); return photo.naturalWidth > 0 && !!photo.alt;",
            arguments: [:], in: nil, contentWorld: .page)
        guard decoded as? Bool == true else { fail("Missing photo or label on " + path) }
    }
    if path.hasSuffix("/my-garden") {
        _ = try await web.evaluateJavaScript("document.querySelector('.garden > header button').click(); true")
        try await Task.sleep(nanoseconds: 300_000_000)
        let opened = "!!document.querySelector('dialog[open] .garden-backup') && !window.va"
        guard try await web.evaluateJavaScript(opened) as? Bool == true else { fail("Backup or privacy at " + path) }
    }
    if path.hasSuffix("/find-my-plant") {
        let advanced = try await web.callAsyncJavaScript("""
            const progress = document.querySelector('.quiz-progress > span');
            const before = progress.textContent;
            document.querySelector('.quiz-actions .primary').click();
            await new Promise(resolve => setTimeout(resolve, 200));
            const heading = document.querySelector('.quiz-question h2');
            return heading === document.activeElement && progress.textContent !== before &&
                heading.textContent.startsWith(progress.textContent);
            """, arguments: [:], in: nil, contentWorld: .page)
        guard advanced as? Bool == true else { fail("Quiz step focus at " + path) }
    }
    if path.hasSuffix("/compare") {
        let restored = try await web.callAsyncJavaScript("""
            const buttons = () => document.querySelectorAll('.comparison-remove');
            if (buttons().length !== 3) return false;
            const controls = document.querySelectorAll('.comparison-table thead :is(a,button)');
            if (controls.length !== 6) return false;
            for (const el of controls) {
                el.focus();
                await new Promise(resolve => setTimeout(resolve, 180));
                const rect = el.getBoundingClientRect();
                const frame = el.closest('.comparison-scroller').getBoundingClientRect();
                if (rect.left < frame.left || rect.right > frame.right || el !== document.activeElement) return false;
                if (!el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))) return false;
            }
            buttons()[1].click();
            await new Promise(resolve => setTimeout(resolve, 200));
            return buttons().length === 2 && buttons()[1] === document.activeElement;
            """, arguments: [:], in: nil, contentWorld: .page)
        guard restored as? Bool == true else { fail("Comparison focus at " + path) }
    }
    print(path, "passed at 100%, 200% and 400%")
}

Task { @MainActor in
    do {
        for prefix in ["", "/fr", "/zh-hans"] {
            try await check(prefix + "/my-garden", ready: ".garden-empty")
            try await check(prefix + "/finder", ready: "html[data-flower-theme]")
            try await check(prefix + "/floraview", ready: ".fv-sample")
            try await check(prefix + "/plants/amsonia-tabernaemontana", ready: "html[data-flower-theme] .profile-photo img")
            try await check(prefix + "/find-my-plant", ready: "html[data-flower-theme] .quiz-option")
            _ = try await web.evaluateJavaScript("""
                localStorage.setItem('floraseek-comparison',
                    JSON.stringify(['pothos', 'snake-plant', 'amsonia-tabernaemontana'])); true
                """)
            try await check(prefix + "/compare", ready: ".comparison-remove")
        }
        exit(0)
    } catch { fail(String(describing: error)) }
}
app.run()
