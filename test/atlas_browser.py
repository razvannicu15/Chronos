"""Run with python test/atlas_browser.py after installing Playwright and Chromium."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def smoke(browser, url, width, height):
    context = browser.new_context(viewport={"width": width, "height": height},
                                  locale="ro-RO", is_mobile=width < 900,
                                  has_touch=width < 900, service_workers="block")
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('ch_intro','1')")
    page.goto(url)
    loc = page.locator
    expect(loc("#map path.st").first).to_be_attached(timeout=20000)

    def search(text):
        loc("#bSearch").click()
        loc("#q").fill(text)

    loc("#bWhen").click()
    loc("#compareDate").click()
    loc("#cmpPreset").click()
    expect(loc("#cmpMap svg")).to_have_count(2, timeout=12000)
    expect(loc("#cmpName0")).not_to_have_text("")
    expect(loc("#mapChanges")).to_be_visible()
    if width == 1366:
        expect(loc("#diffContent")).to_contain_text("Regatul Sârbilor, Croaților și Slovenilor")
        expect(loc("#diffContent")).not_to_contain_text("Regatul Iugoslaviei")
    if width < 800:
        loc("#divider").evaluate("el=>{el.value=25;el.dispatchEvent(new Event('input'))}")
        assert loc("#cmpMap").evaluate("e=>e.style.getPropertyValue('--split')") == "25%"
    else:
        expect(loc("#divider")).to_be_hidden()
    assert loc("#cmpMap svg>g:first-child").evaluate_all(
        "els=>els.length===2 && els[0].getAttribute('transform')===els[1].getAttribute('transform')")
    loc("#yearB").fill("1914")
    loc("#cmpGo").click()
    expect(loc("#cmpStatus")).to_contain_text("doi ani")
    expect(loc("#cmpMap svg")).to_have_count(0)
    assert page.evaluate("window.chronosBack()")
    expect(loc("#ovCompare")).to_be_hidden()
    if width == 344:
        search("Cluj")
        loc("#res [data-city]").filter(has_text="Cluj-Napoca").first.click()
        expect(loc("#shTitle")).to_have_text("Cluj-Napoca")
        expect(loc("#map .pin")).to_be_visible()
        loc("[data-a=who]").click()
        expect(loc("#who")).to_contain_text("Kolozsvár")
        expect(loc("#territories .ri").first).to_be_visible(timeout=20000)
        loc("[data-a=compare]").click()
        expect(loc("#cmpMap svg")).to_have_count(2, timeout=15000)
        loc("#cmpClose").click()
        expect(loc("#shTitle")).to_have_text("Cluj-Napoca")
        loc("#shClose").click()
        search("Bucuresti")
        expect(loc("#res [data-city]").first).to_contain_text("București")
        loc("#q").fill("Kolozsvar")
        expect(loc("#res [data-city]").first).to_contain_text("Cluj-Napoca")
        loc("#q").fill("Ginghis")
        expect(loc("#res [data-route=genghis]")).to_be_visible()
        expect(loc("#res [data-id=p720]")).to_have_count(1)
        expect(loc("#res [data-rl$=Q720]")).to_have_count(0)
        loc("#q").fill("44 î.Hr.")
        expect(loc("[data-year='-44']")).to_be_visible()
        loc("#q").fill("1812")
        loc("[data-year='1812']").click()
        expect(loc("#snap b")).to_have_text("1812")
        search("1900")
        loc("[data-year='1900']").click()
        expect(loc("#snap b")).to_have_text("1900")
        loc("#bWhen").click()
        columns = loc("#wheel .col")

        def roll(col, clicks):
            columns.nth(col).evaluate("""(el,n)=>{
              for(let i=0;i<n;i++) el.dispatchEvent(new WheelEvent('wheel',{deltaY:1}))
            }""", clicks)

        roll(1, 2)
        roll(2, 31)
        expect(columns.nth(2).locator(".c")).to_have_text("28")
        roll(0, 4)
        roll(2, 1)
        expect(columns.nth(2).locator(".c")).to_have_text("29")
        loc("#dGo").click()
        expect(loc("#snap b")).to_have_text("1904")
        # Local history has already visited the ancient map. Drop memory and
        # disable the HTTP cache so this really tests an unavailable century.
        page.route("**/maps/clio/**", lambda route: route.continue_())
        page.reload()
        expect(loc("#snap b")).to_be_visible(timeout=15000)
        context.set_offline(True)
        loc("#bWhen").click()
        loc("#quick button").first.click()
        loc("#dGo").click()
        expect(loc("#retryMap")).to_be_visible()
        expect(loc("#map path.st")).to_have_count(0)
        expect(loc("#map .sl")).to_have_count(0)
        context.set_offline(False)
        page.evaluate("document.getElementById('retryMap')?.click()")
        expect(loc("#snap b")).to_contain_text("2560", timeout=12000)

    if width == 1366:
        search("Waterloo")
        loc("#res [data-id^=e]").first.click()
        expect(loc(".elsewhere summary")).to_contain_text("1815")
        loc(".elsewhere summary").click()
        expect(loc(".elsewhere .ri").first).to_be_visible()
        loc("#shClose").click()
    if width == 412:
        # Simulate the unversioned offline download plus a failing versioned request.
        page.evaluate("""async()=>{
          const cache=await caches.open("browser-test");
          await cache.addAll(["data/trasee/index.json","data/trasee/napoleon.json"]);
        }""")
        page.route("**/data/trasee/*.json?*", lambda r: r.fulfill(status=503))
    search("Napoleon")
    loc("#res [data-route=napoleon]").click()
    expect(loc("#rtN")).to_contain_text("1 din 17")
    loc("#rtF").click()
    expect(loc("#rtN")).to_contain_text("2 din 17")
    expect(loc(".refs a").first).to_be_attached()
    expect(loc(".tl")).to_be_hidden()
    page.reload()
    expect(loc("#snap b")).to_be_visible(timeout=20000)
    loc("#bRt").click()
    loc(".resume").click()
    expect(loc("#rtN")).to_contain_text("2 din 17")
    expect(loc("#shTitle")).to_contain_text("Campo Formio")
    page.wait_for_timeout(1500)
    assert page.evaluate("""()=>{
      const map=document.querySelector('#map').getBoundingClientRect();
      const labels=[...document.querySelectorAll('#rtg text')];
      return labels.length>=2 && labels.every(el=>{
        const b=el.getBoundingClientRect();
        return b.left>=0 && b.right<=map.right && b.top>=0 && b.bottom<=map.bottom
      }) && document.documentElement.scrollWidth<=innerWidth
    }""")
    assert page.evaluate("window.chronosBack()")
    expect(loc("#rtbar")).to_be_hidden()
    expect(loc(".tl")).to_be_visible()
    assert not errors, errors
    context.close()
    print(width, height, "OK")


def ruler_names(browser, url):
    context = browser.new_context(viewport={"width":365,"height":800}, is_mobile=True,
                                  has_touch=True, service_workers="block")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("https://**", lambda route: route.abort())
    page.add_init_script("localStorage.setItem('ch_intro','1');localStorage.setItem('ch_rulOn','1')")
    page.goto(url)
    loc = page.locator
    expect(loc("#map path.st").first).to_be_attached()
    for year, short, full, en in [
        (1225, "Ștefan Întâiul Încoronat", "Ștefan Întâiul Încoronat", "Stefan the First-Crowned"),
        (1134, "Iaropolk al II-lea", "Iaropolk al II-lea al Kievului", "Yaropolk II of Kiev"),
        (930, "Petru I al Bulgariei", "Petru I al Bulgariei", "Peter I of Bulgaria"),
        (825, "Omurtag al Bulgariei", "Omurtag al Bulgariei", "Omurtag of Bulgaria"),
    ]:
        page.evaluate("""year=>{
          const [,,w,h]=document.querySelector('#map').getAttribute('viewBox').split(' ').map(Number);
          const [x,y]=d3.geoNaturalEarth1().fitWidth(w-12,{type:'Sphere'}).translate([w/2,h/2])([25,46]);
          localStorage.setItem('ch_zt',JSON.stringify([.5-x*34/w,.5-y*34/h,34]));
          localStorage.setItem('ch_t',year+.5);
        }""",year)
        page.reload()
        expect(loc("#yr")).to_have_text(str(year))
        card = loc(".rcard").filter(has_text=short).first
        expect(card).to_be_visible()
        card.click()
        expect(loc("#shTitle")).to_have_text(full)
        if year == 825:
            expect(loc("#wk .desc")).to_contain_text("Pliska")
        loc("#shClose").click()
        loc("#bSearch").click()
        for query in [en,short]:
            loc("#q").fill(query)
            expect(loc("#res [data-rl]").filter(has_text=full).first).to_be_visible()
        loc("#ovSearch [data-close]").first.click()
    for lang, name in [("en",en),("ro",full)]:
        loc("#bMenu").click()
        loc(f"#segLg [data-lg={lang}]").click()
        loc("#ovSet [data-close]").click()
        expect(loc(".rcard").filter(has_text=name).first).to_be_visible()
    assert not errors, errors
    context.close()
    print("Ruler names RO/EN OK")


def route_navigation(browser, url):
    context = browser.new_context(viewport={"width": 344, "height": 760},
                                  is_mobile=True, has_touch=True, service_workers="block")
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('ch_intro','1')")
    page.goto(url)
    loc = page.locator
    expect(loc("#map path.st").first).to_be_attached(timeout=20000)
    loc("#bRt").click()
    page.wait_for_selector("[data-rt=alexander]", state="attached")
    page.evaluate("document.querySelector('[data-rt=alexander]').click()")
    expect(loc("#rtbar")).to_be_visible()
    expect(loc("#rtN")).to_contain_text("19")
    n = page.evaluate("document.querySelectorAll('.rtprog').length")
    assert n == 1
    box = loc("#rtHit").bounding_box()
    assert box["height"] >= 20 and box["width"] > 200

    def step_no():
        return page.evaluate("document.querySelector('#rtN').textContent")

    first = step_no()
    # drag the progress bar to the middle: preview changes during the drag, commit on release
    mid = box["x"] + box["width"] * 0.5
    y = box["y"] + box["height"] / 2
    page.mouse.move(box["x"] + 4, y)
    page.mouse.down()
    page.mouse.move(mid, y, steps=4)
    during = step_no()
    assert during != first
    page.mouse.up()
    page.wait_for_timeout(500)
    after = step_no()
    assert after == during and after != first
    assert page.evaluate("document.querySelector('#rtbar').classList.contains('drag')") is False
    # swipe left on the card goes to the next step, right goes back, short or vertical moves do nothing
    def swipe(dx, dy=0):
        page.evaluate("""([dx, dy]) => {
          const el = document.querySelector('#shBody'), r = el.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 80);
          const mk = (type, cx, cy) => new TouchEvent(type, {bubbles: true, cancelable: true,
            touches: type === 'touchend' ? [] : [new Touch({identifier: 1, target: el, clientX: cx, clientY: cy})],
            changedTouches: [new Touch({identifier: 1, target: el, clientX: cx, clientY: cy})]});
          el.dispatchEvent(mk('touchstart', x, y));
          el.dispatchEvent(mk('touchend', x + dx, y + dy));
        }""", [dx, dy])
        page.wait_for_timeout(400)
    swipe(-120)
    assert step_no() != after
    swipe(120)
    assert step_no() == after
    swipe(-30)
    assert step_no() == after
    swipe(-120, 150)
    assert step_no() == after
    assert not errors, errors
    context.close()
    print("Route navigation OK")


def route_navigation_edges(browser, url):
    context = browser.new_context(viewport={"width": 412, "height": 860},
                                  is_mobile=True, has_touch=True, service_workers="block")
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('ch_intro','1')")
    page.goto(url)
    loc = page.locator
    expect(loc("#map path.st").first).to_be_attached(timeout=20000)
    loc("#bRt").click()
    page.wait_for_selector("[data-rt=ottoman]", state="attached")
    page.evaluate("document.querySelector('[data-rt=ottoman]').click()")
    expect(loc("#rtbar")).to_be_visible()
    label = page.inner_text("#rtN")
    assert label.startswith("≈"), label
    cdp = context.new_cdp_session(page)
    box = loc("#rtHit").bounding_box()
    y = box["y"] + box["height"] / 2

    def touch(kind, x=0, yy=0):
        cdp.send("Input.dispatchTouchEvent", {"type": kind,
                 "touchPoints": [] if kind in ("touchEnd", "touchCancel") else [{"x": x, "y": yy}]})
    # a cancelled drag restores the whole label, including the approximate marker
    touch("touchStart", box["x"] + 5, y)
    touch("touchMove", box["x"] + box["width"] * 0.5, y)
    assert page.inner_text("#rtN") != label
    touch("touchCancel")
    page.wait_for_timeout(300)
    assert page.inner_text("#rtN") == label
    # the preview of an approximate step keeps the marker too
    touch("touchStart", box["x"] + box["width"] * 0.05, y)
    touch("touchMove", box["x"] + 5, y)
    assert page.inner_text("#rtN") == label
    touch("touchEnd")
    page.wait_for_timeout(300)
    # a horizontal swipe over selected text does not change the step
    page.evaluate("""() => {
      const t = document.querySelector('.rtx'), r = document.createRange();
      r.setStart(t.firstChild, 0); r.setEnd(t.firstChild, 10);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      const el = document.querySelector('#shBody'), b = el.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + 60;
      const mk = (type, cx) => new TouchEvent(type, {bubbles: true, cancelable: true,
        touches: type === 'touchend' ? [] : [new Touch({identifier: 1, target: el, clientX: cx, clientY: y})],
        changedTouches: [new Touch({identifier: 1, target: el, clientX: cx, clientY: y})]});
      el.dispatchEvent(mk('touchstart', x)); el.dispatchEvent(mk('touchend', x - 140));
    }""")
    page.wait_for_timeout(400)
    assert page.inner_text("#rtN") == label
    assert not errors, errors
    context.close()
    print("Route navigation edge cases OK")


def romanian_heads(browser, url):
    context = browser.new_context(viewport={"width":1366,"height":768}, service_workers="block")
    page = context.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("https://**", lambda route: route.abort())
    page.add_init_script("localStorage.setItem('ch_intro','1');localStorage.setItem('ch_rulOn','1')")
    page.goto(url)
    loc = page.locator
    expect(loc("#map path.st").first).to_be_attached()
    page.evaluate("""()=>{
        const [,,w,h]=document.querySelector('#map').getAttribute('viewBox').split(' ').map(Number);
        const [x,y]=d3.geoNaturalEarth1().fitWidth(w-12,{type:'Sphere'}).translate([w/2,h/2])([26,45]);
        localStorage.setItem('ch_zt',JSON.stringify([.5-x*12/w,.5-y*12/h,12]));
    }""")
    for year, name, term in [
        (1859,"Alexandru Ioan Cuza","1859 – 1866"),
        (1880,"Carol I al României","1866 – 1881"),
        (1902,"Carol I al României","1881 – 1914"),
        (1921,"Ferdinand I al României","1914 – 1927"),
        (1928,"Mihai I al României","1927 – 1930"),
        (1935,"Carol al II-lea al României","1930 – 1940"),
        (1941,"Mihai I al României","1940 – 1947"),
        (1947,"Mihai I al României","1940 – 1947"),
        (1955,"Petru Groza","1952 – 1958"),
        (1962,"Gheorghe Gheorghiu-Dej","1961 – 1965"),
        (1966,"Chivu Stoica","1965 – 1967"),
        (1971,"Nicolae Ceaușescu","1967 – 1974"),
        (1979,"Nicolae Ceaușescu","1974 – 1989"),
        (1989,"Nicolae Ceaușescu","1974 – 1989"),
        (1998,"Emil Constantinescu","1996 – 2000"),
    ]:
        page.evaluate("y=>localStorage.setItem('ch_t',y+.5)",year)
        page.reload()
        expect(loc("#yr")).to_have_text(str(year))
        card = loc(f'.rcard[title="{name}"]')
        expect(card).to_contain_text(term)
        expect(card).to_be_visible()
        if year in (1902,1941,1979):
            card.click()
            expect(loc("#shTitle")).to_have_text(name)
            loc("#shClose").click()
    assert not errors, errors
    context.close()
    print("Romanian heads of state OK")


def regional(browser, url):
    context = browser.new_context(viewport={"width": 344, "height": 760},
                                  is_mobile=True, has_touch=True, service_workers="block")
    page = context.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('ch_intro','1')")
    page.route("https://**", lambda route: route.abort())
    page.goto(url)
    loc = page.locator
    expect(loc("#map path.st").first).to_be_attached()
    for query, unwanted in [("geti", "Ozurgeti"), ("daci", "Nexhat Daci"), ("tomis", "Tomislav")]:
        loc("#bSearch").click()
        loc("#q").fill(query)
        expect(loc("#res [data-ancient]").first).to_be_visible()
        expect(loc("#res")).not_to_contain_text(unwanted)
        if query == "daci":
            loc("#res [data-id=s173082]").click()
            expect(loc("#rl .rl")).to_have_count(2)
            loc("#shBody [data-id=p1425]").click()
            expect(loc("#shTitle")).to_have_text("Traian")
        else:
            loc("#res [data-ancient]").first.click()
        loc("#shClose").click()
    for query, key, target in [("huni", "hun", "p36724"), ("avari", "avar", "s28411"),
                               ("Slavs", "slav", "e805050"),
                               ("Pliska", "pliska", "e403416"), ("pecenegi", "pec", "s1108445")]:
        loc("#bSearch").click()
        loc("#q").fill(query)
        loc(f"#res [data-ancient={key}]").click()
        expect(loc(f".ant[data-ancient={key}]")).to_be_visible()
        expect(loc(f"#shBody [data-id={target}]")).to_be_visible()
        if key == "pec":
            loc("#shBody [data-ancient=hon]").click()
            expect(loc("#yr")).to_have_text("895")
        loc("#shClose").click()
    for query, key, year, target in [
        ("Transilvania", "voiv", "1176", "s171150"),
        ("Tara Romaneasca", "wall", "1330", "e1076246"),
        ("Bogdan I", "mold", "1365", "e954356"),
        ("Dobrogea", "dob", "1370", "s420759"),
        ("Stefan cel Mare", "stefan", "1475", "e1073358"),
    ]:
        loc("#bSearch").click()
        loc("#q").fill(query)
        if key == "voiv":
            expect(loc("#res [data-id=s655621]")).to_contain_text("1570")
        loc(f"#res [data-ancient={key}]").click()
        expect(loc("#yr")).to_have_text(year)
        expect(loc(f".ant[data-ancient={key}]")).to_be_visible()
        expect(loc(f"#shBody [data-id={target}]")).to_be_visible()
        if key == "wall":
            loc("#shBody [data-ancient=ioaniti]").click()
            expect(loc("#yr")).to_have_text("1247")
            expect(loc("#shBody .desc").first).to_contain_text("Litovoi")
        if key == "stefan":
            loc("#shBody [data-ancient=cosmin]").click()
            expect(loc("#yr")).to_have_text("1497")
        loc("#shClose").click()
    loc("#bModern").click()
    expect(loc("path.modern")).to_be_visible()
    assert loc("path.modern").evaluate(r"p => /\.\d{3}/.test(p.getAttribute('d'))")
    loc("#bModern").click()
    expect(loc("path.modern")).to_be_hidden()
    for year, keys in [("1599", ["Q389004","Q10957559","Q655621"]),
                       ("1600", ["union1600"]), ("1601", ["Q389004","Q10957559","Q655621"])]:
        loc("#bSearch").click()
        loc("#q").fill(year)
        loc(f"[data-year='{year}']").click()
        expect(loc("#snap b")).to_have_text(year)
        page.wait_for_function("""keys => {
            const found = [...document.querySelectorAll('#map .lay:last-child path.st')]
              .map(p => p.__data__.properties.qid)
              .filter(id => ['union1600','Q389004','Q10957559','Q655621'].includes(id));
            return found.length === keys.length && keys.every(k=>found.includes(k));
        }""", arg=keys)
    loc("#bSearch").click()
    loc("#q").fill("Mihai Viteazul")
    loc("#res [data-ancient=mihai]").click()
    expect(loc("#shTitle")).to_have_text("Mihai Viteazul")
    for key, year in [("selim","1599"),("union1600","1600"),("miras","1600"),
                      ("gurus","1601"),("mihai","1600"),("union1600","1600"),
                      ("union1859","1859"),("cuza","1859")]:
        loc(f"#shBody [data-ancient={key}]").click()
        expect(loc("#yr")).to_have_text(year)
        expect(loc(f".ant[data-ancient={key}]")).to_be_visible()
    expect(loc("#shBody [data-id=s958291]")).to_be_visible()
    loc("#shClose").click()
    assert not errors, errors
    context.close()
    print("Regional search and links OK")


def dacia(browser, url):
    # Simulate fresh upstream data without the editorial additions.
    context = browser.new_context(viewport={"width": 412, "height": 915}, locale="ro-RO",
                                  is_mobile=True, has_touch=True, service_workers="block")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('ch_intro','1')")
    page.route("https://**", lambda route: route.abort())
    page.route("**/data/rulers.json*", lambda route: route.fulfill(json={}))
    page.route("**/data/rulers_names.json*", lambda route: route.fulfill(json={}))
    page.route("**/data/core.json", lambda route: route.fulfill(
        json={"gen": "refresh", "events": [], "spans": [], "people": [], "cities": []}))
    page.goto(url)
    loc = page.locator
    expect(loc("#map path.st").first).to_be_attached()
    for name, key, year in [("Dacia", "data-id=s173082", "50 î.Hr."),
                            ("Burebista", "data-rl$=Q309869", "82 î.Hr."),
                            ("Decebal", "data-rl$=Q28928", "87")]:
        loc("#bSearch").click()
        loc("#q").fill(name)
        loc(f"#res [{key}]").click()
        expect(loc("#shTitle")).to_have_text(name)
        expect(loc("#yr")).to_have_text(year)
        page.wait_for_function("""() => [...document.querySelectorAll('#map .lay:last-child path.st')]
            .some(p => p.__data__.properties.NAME === 'Dacia' && p.getAttribute('d'))""")
        if name == "Dacia":
            expect(loc("#rl .rl")).to_have_count(2)
            loc("#rl .rl").last.click()
            expect(loc("#shTitle")).to_have_text("Decebal")
        else:
            expect(loc(".rcard").filter(has_text=name)).to_be_visible()
            expect(loc("#shBody .desc").first).to_contain_text(name)
        loc("#shClose").click()
    for query, key, title in [("traci", "thr", "Traci"), ("daci", "dac", "Daci"),
                              ("Regatul Odris", "odris", "Regatul Odris"),
                              ("Tomis", "tom", "Tomis"), ("Dacia romana", "rom", "Dacia romană"),
                              ("Slavi", "slav", "Slavi"),
                              ("Valahia", "wall", "Formarea Țării Românești"),
                              ("Moldova", "mold", "Formarea Moldovei"),
                              ("Michael the Brave", "mihai", "Mihai Viteazul"),
                              ("Sasi", "sax", "Sași"), ("Cumani", "cumans", "Cumani"),
                              ("Magyars", "mag", "Maghiari"), ("geti", "get", "Geți")]:
        loc("#bSearch").click()
        loc("#q").fill(query)
        loc(f"#res [data-ancient={key}]").click()
        expect(loc("#shTitle")).to_have_text(title)
        expect(loc(f".ant[data-ancient={key}]")).to_be_visible()
        if key == "get":
            loc(".ant[data-ancient=get]").tap()
            loc("#shBody [data-ancient=dro]").click()
            expect(loc("#shTitle")).to_have_text("Dromihete")
        loc("#shClose").click()
    loc("#bMenu").click()
    switch = page.get_by_role("switch", name="Populații și culturi")
    expect(switch).to_have_attribute("aria-checked", "false")
    expect(loc(".ant-area")).to_have_count(0)
    switch.click()
    expect(loc(".ant-area").first).to_be_attached()
    page.reload()
    loc("#bMenu").click()
    expect(switch).to_have_attribute("aria-checked", "true")
    switch.click()
    expect(loc(".ant-area")).to_have_count(0)
    page.reload()
    loc("#bMenu").click()
    expect(switch).to_have_attribute("aria-checked", "false")
    assert not errors, errors
    context.close()
    print("Dacia and ancient peoples after refresh OK")


def alphabets(browser, url):
    # Belgium held a concession in Tianjin and Romania's southern border runs through
    # Bulgaria's script area: neither may decide the colour of the whole country.
    # Overlapping or neighbouring regions must not flip ancient states either.
    latin, greek, hebrew = "#3F6FB5", "#2A9D8F", "#2E4A9E"
    for t, want in [("1920.7", {"Kingdom of Spain": latin, "Kingdom of Belgium": latin,
                                "Kingdom of Romania": latin, "Kingdom of Greece": greek}),
                    ("-299.5", {"Greek City-States": greek}),
                    ("-39.5", {"Judea": hebrew, "Nabataeans": "#305ba6"})]:
        context = browser.new_context(viewport={"width": 412, "height": 860}, service_workers="block")
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://**", lambda route: route.abort())
        page.add_init_script(f"""localStorage.setItem('ch_intro','1');
            localStorage.setItem('ch_layer','"scr"');localStorage.setItem('ch_t','{t}')""")
        page.goto(url)
        page.wait_for_function("""want => {
            const fill = {};
            for (const p of document.querySelectorAll('#map .lay:last-child path.st')) {
              const d = p.__data__.properties;
              fill[d.Name || d.NAME] = p.getAttribute('fill');
            }
            return Object.entries(want).every(([n, c]) => fill[n] === c);
        }""", arg=want, timeout=20000)
        assert not errors, errors
        context.close()
    print("Alphabet colours OK")


def corrections(browser, url):
    # data/fix.json is applied over the imported data: Julian-calendar days, missing rulers,
    # no rulers from unrelated states.
    context = browser.new_context(viewport={"width": 412, "height": 860}, locale="ro-RO", service_workers="block")
    page = context.new_page()
    page.set_default_timeout(20000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("https://**", lambda route: route.abort())
    page.add_init_script("localStorage.setItem('ch_intro','1')")
    page.goto(url)
    expect(page.locator("#map path.st").first).to_be_attached()
    results = page.locator("#res")

    def search(text):
        page.locator("#bSearch").click()
        page.locator("#q").fill(text)

    search("Hastings")
    expect(results).to_contain_text("14 oct 1066")
    page.evaluate("window.chronosBack()")
    search("Euromaidan")
    expect(results).to_contain_text("21 noi 2013")
    page.evaluate("window.chronosBack()")
    search("Matei Basarab")
    expect(results.locator("[data-rl]")).to_contain_text("1632 – 1654")
    page.evaluate("window.chronosBack()")
    for text, wanted in (("Asediul Niceei", "14 mai 1097"), ("Asediul Lisabonei", "1147"),
                         ("Attila", "≈ 406–453"), ("Mihai I al României", "1927 – 1930, 1940 – 1947")):
        search(text)
        expect(results).to_contain_text(wanted)
        expect(results).not_to_contain_text("noi 1147")
        page.evaluate("window.chronosBack()")
    # Search for a valid ruler first, so an empty list cannot pass before the data loads.
    search("Amangkurat")
    expect(results.locator("[data-rl]").first).to_be_visible()
    page.locator("#q").fill("Randy Williams")
    expect(results.locator("[data-rl]")).to_have_count(0)
    assert not errors, errors
    context.close()
    print("Data corrections OK")


def playback(browser, url):
    # Play covers years at a usable pace even if the timeline was left zoomed on months or days.
    def start(zoom):
        context = browser.new_context(viewport={"width": 412, "height": 860}, locale="ro-RO",
                                      has_touch=True, service_workers="block")
        page = context.new_page()
        page.set_default_timeout(20000)
        page.route("https://**", lambda route: route.abort())
        page.add_init_script(f"""localStorage.setItem('ch_intro','1');localStorage.setItem('ch_t','1700.5');
            if(!localStorage.getItem('ch_ppy'))localStorage.setItem('ch_ppy','{zoom}')""")
        page.goto(url)
        expect(page.locator("#map path.st").first).to_be_attached()
        page.locator("#bPlay").click()
        return context, page

    year = "+document.getElementById('yr').textContent"
    for zoom in (720, 9125):    # months, days
        context, page = start(zoom)
        page.wait_for_function(f"{year}>=1712")
        expect(page.locator("#yrm")).to_have_text("")
        assert page.evaluate("localStorage.getItem('ch_ppy')") == "3"
        page.locator("#bPlay").click()
        stopped = page.evaluate(year)
        page.wait_for_timeout(300)
        assert page.evaluate(year) == stopped
        context.close()
    context, page = start(10)   # a yearly zoom is the user's choice
    page.wait_for_function(f"{year}>=1702")
    assert page.evaluate("localStorage.getItem('ch_ppy')") == "10"
    context.close()
    # A manual zoom during the return to years pauses playback and is kept, also after a reload.
    for gesture in ("pinch", "wheel"):
        context, page = start(9125)
        box = page.locator("#tlw").bounding_box()
        x, y = box["x"] + box["width"] / 2, box["y"] + 20
        if gesture == "pinch":
            cdp = context.new_cdp_session(page)

            def touch(kind, gap=None):
                points = [] if gap is None else [{"x": x - gap, "y": y, "id": 0}, {"x": x + gap, "y": y, "id": 1}]
                cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})
            touch("touchStart", 45)
            for gap in (50, 65, 90, 110):
                touch("touchMove", gap)
            touch("touchEnd")
        else:
            page.mouse.move(x, y)
            page.mouse.wheel(0, -120)
        expect(page.locator("#spd")).to_be_hidden()
        zoom = page.evaluate("localStorage.getItem('ch_ppy')")
        assert float(zoom) > 17.5, zoom
        page.wait_for_timeout(1200)
        assert page.evaluate("localStorage.getItem('ch_ppy')") == zoom
        page.reload()
        expect(page.locator("#map path.st").first).to_be_attached()
        assert page.evaluate("localStorage.getItem('ch_ppy')") == zoom
        context.close()
    print("Playback pace OK")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Static, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
            route_navigation(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            route_navigation_edges(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            romanian_heads(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            ruler_names(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            regional(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            alphabets(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            corrections(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            playback(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            dacia(browser, f"http://127.0.0.1:{server.server_port}/atlas/")
            for viewport in [(344, 760), (412, 915), (820, 850), (1366, 768)]:
                smoke(browser, f"http://127.0.0.1:{server.server_port}/atlas/", *viewport)
            browser.close()
        server.shutdown()
