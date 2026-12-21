import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.testobject.ConditionType
import groovy.json.JsonSlurper
import groovy.json.JsonOutput

// S1-KAT-17 | Owner: S1 | Module: Services Browse
// Navbar 'Services' link opens /serv
// EP valid: read-only browse. Expected: URL ends with /serv and h1 'Our Recycling Services' is shown

String WEB = 'http://localhost:5173'
String API = 'http://localhost:5000'

TestObject byCss(String css) {
    TestObject t = new TestObject(css)
    t.addProperty('css', ConditionType.EQUALS, css)
    return t
}

int countOf(String css) {
    try { return WebUI.findWebElements(byCss(css), 1).size() } catch (Exception e) { return 0 }
}

// poll (no fixed sleep): wait until the URL ends with the given text
void waitUrlEndsWith(String end) {
    long limit = System.currentTimeMillis() + 10000
    while (!WebUI.getUrl().endsWith(end) && System.currentTimeMillis() < limit) { WebUI.delay(0.2) }
    WebUI.verifyEqual(WebUI.getUrl().endsWith(end), true)
}

// poll until the first element of 'css' has the expected text (ignores case; page may still be re-rendering)
void waitTextEquals(String css, String expected) {
    long limit = System.currentTimeMillis() + 10000
    String actual = ''
    while (System.currentTimeMillis() < limit) {
        try { actual = WebUI.getText(byCss(css)).trim() } catch (Exception e) { actual = '' }
        if (actual.equalsIgnoreCase(expected)) break
        WebUI.delay(0.2)
    }
    WebUI.verifyEqual(actual.equalsIgnoreCase(expected), true)
}

void waitCards(int expected) {
    long limit = System.currentTimeMillis() + 10000
    while (countOf('[data-testid="service-card"]') != expected && System.currentTimeMillis() < limit) { WebUI.delay(0.2) }
    WebUI.verifyEqual(countOf('[data-testid="service-card"]'), expected)
}


WebUI.openBrowser('')
try {
    WebUI.maximizeWindow()
    WebUI.navigateToUrl(WEB + '/')
    WebUI.waitForElementClickable(byCss('a.nav-link[href="/serv"]'), 10)
    WebUI.click(byCss('a.nav-link[href="/serv"]'))
    waitUrlEndsWith('/serv')
    waitTextEquals('h1', 'Our Recycling Services')
} finally {
    WebUI.closeBrowser()
}
