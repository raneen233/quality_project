import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.testobject.ConditionType
import groovy.json.JsonSlurper
import groovy.json.JsonOutput

// S1-KAT-14 | Owner: S1 | Module: Services Browse
// Every service price is between 1 and 100000 EGP
// EP valid: read-only browse. Expected: Each price number n satisfies 1 <= n <= 100000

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
    def api = new JsonSlurper().parse(new URL(API + '/api/services'))
    WebUI.navigateToUrl(WEB + '/')
    waitCards(api.size())
    def prices = WebUI.findWebElements(byCss('[data-testid="service-price"]'), 10)
    WebUI.verifyEqual(prices.size(), api.size())
    prices.each {
        def m = (it.getText() =~ /(\d+(?:\.\d+)?)\s*EGP/)
        WebUI.verifyEqual(m.find(), true)
        double n = Double.parseDouble(m.group(1))
        WebUI.verifyEqual(n >= 1 && n <= 100000, true)
    }
} finally {
    WebUI.closeBrowser()
}
