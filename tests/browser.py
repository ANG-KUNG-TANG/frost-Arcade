"""Run against an extracted public folder using a temporary local server."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

PUBLIC = Path(__file__).resolve().parents[1] / 'public'


class Server(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_library(browser, url):
    page = browser.new_page(viewport={"width": 1366, "height": 850})
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(url, wait_until="domcontentloaded")
    assert page.locator("#wispvale").get_attribute("href") == "wispvale.html"
    page.click("#next")
    assert page.inner_text("h1") == "Frost Arcade"
    page.click("#prev")
    assert page.inner_text("h1") == "Wispvale"
    assert page.locator("#play").get_attribute("href").endswith("wispvale.html")
    # Test the player independently of the external campaign server.
    campaign = "https://golden-empire-strategy.vercel.app/"
    page.route(campaign, lambda route: route.fulfill(content_type="text/html", body="<main>Campaign</main>"))
    assert page.locator("nav a").count() == 3
    page.click("#empire")
    assert page.frame_locator("iframe").locator("main").inner_text() == "Campaign"
    assert page.locator("#direct").get_attribute("href") == campaign
    page.click("#expand")
    page.wait_for_selector("#expand[aria-pressed=true]")
    page.click("#expand")
    page.wait_for_selector("#expand[aria-pressed=false]")
    page.click('header a[href="./"]')
    page.click("#arcade")
    assert page.locator(".card").count() == 30
    page.locator(".love").first.click()
    page.click("#saved")
    assert page.locator(".card").count() == 1
    page.click("#saved")
    for n in range(1,6):
        page.locator("#filters button").nth(n).click()
        assert page.locator(".card").count() == 6
    page.locator("#filters button").first.click()
    page.fill("#query","Kick")
    assert page.locator(".card").count() == 1
    page.fill("#query","")
    assert page.locator("#regions button").count() == 5
    mapped = set()
    for region in range(5):
        page.locator("#regions button").nth(region).click()
        mapped.update(page.locator("#stops span").all_text_contents())
    assert len(mapped) == 30
    page.locator("#regions button").first.click()
    page.click("#start")
    page.wait_for_function("ready",timeout=80000)
    page.evaluate("""() => {
        window.framesSeen=0;
        const report=window.frostReport;
        window.frostReport=(msg)=>{framesSeen++;report(msg)};
    }""")
    for i in range(30):
        if i:
            page.locator(".launch").nth(i).click()
        page.evaluate("window.framesSeen=0")
        page.click("#go")
        sky_stack = page.inner_text("#title") == "Sky Stack"
        # An early drop can legitimately end Sky Stack and stop frame reports.
        page.wait_for_function("framesSeen>10" if sky_stack else "framesSeen>4")
        page.keyboard.down("ArrowRight")
        page.locator("#input").click(position={"x":355,"y":105})
        page.keyboard.up("ArrowRight")
        if sky_stack:
            page.wait_for_function("score === 1 || mode === 'end'")
            if page.evaluate("mode") == "end":
                assert page.inner_text("#heading") == "Round over"
        else:
            page.wait_for_function("framesSeen>10")
        assert page.evaluate("index") == i
        print("OK", i+1, page.inner_text("#title"))
        if i==0:
            page.click("#expand")
            page.wait_for_selector("#expand[aria-pressed=true]")
            page.click("#expand")
            page.wait_for_selector("#expand[aria-pressed=false]")
            page.keyboard.press("p")
            assert page.evaluate("mode")=="pause"
            page.click("#go")
            page.click("#retry")
        if i==19:
            assert page.evaluate("score")>0
        page.keyboard.press("Escape")
        assert page.evaluate("mode")=="closed"
    # Verify the new settings reach the actual Python engine, not just the intro.
    page.locator("#regions button").last.click()
    for level, mines in ((1, 16), (2, 19)):
        page.locator("#stops button").nth(3).click()
        page.locator("#levels button").nth(level).click()
        page.click("#go")
        page.wait_for_function("n => lastStatus.includes('/ '+n+' flags')", arg=mines)
        page.click("#back")
    page.reload(wait_until="domcontentloaded")
    assert page.evaluate("profile.scores[19]>0 && profile.favorites[0]===0")
    assert not errors, errors
    print("OK filters, favorites, search, pause, restart and saved scores")
    page.close()


def check_touch(browser, url):
    page = browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    page.goto(url,wait_until="domcontentloaded")
    assert page.locator("#wispvale").get_attribute("href") == "wispvale.html"
    page.click("#arcade")
    page.wait_for_url("**/arcade.html", wait_until="domcontentloaded")
    page.locator(".launch").first.wait_for()
    page.evaluate("document.fonts.ready")
    for width in (320,390,768):
        page.set_viewport_size({"width":width,"height":844})
        # Chromium may deliver the mobile viewport resize on the following frame.
        page.wait_for_function("""w => matchMedia('(width: '+w+'px)').matches &&
            document.body.scrollWidth <= w""", arg=width, timeout=3000)
        assert page.evaluate("document.body.scrollWidth") <= width
    page.set_viewport_size({"width":390,"height":844})
    page.locator(".launch").nth(5).tap()
    page.wait_for_function("ready",timeout=80000)
    page.tap("#go")
    page.wait_for_function("lastStatus.includes('left')")
    page.set_viewport_size({"width":844,"height":390})
    page.wait_for_timeout(350)
    button=page.locator("#pad button").last.bounding_box()
    touch=page.context.new_cdp_session(page)
    touch.send("Input.dispatchTouchEvent",{
        "type":"touchStart","touchPoints":[{"x":button["x"]+8,"y":button["y"]+8}]
    })
    page.wait_for_function("score>=1",timeout=7500)
    touch.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    page.tap("#back")
    page.locator(".launch").nth(19).tap()
    page.tap("#go")
    page.wait_for_timeout(350)
    page.tap("#pad button")
    rect=page.locator("#input").bounding_box()
    page.touchscreen.tap(rect["x"]+rect["width"]*.43,rect["y"]+rect["height"]*.44)
    page.wait_for_function("lastStatus.includes('1 / 13')",timeout=5000)
    print("OK mobile viewport, touch fire, rotation and mine flags")
    page.close()


if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Server,directory=str(PUBLIC))) as httpd:
        Thread(target=httpd.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{httpd.server_port}/"
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
            check_library(browser,url)
            check_touch(browser,url)
            browser.close()
        httpd.shutdown()
