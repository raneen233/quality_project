import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.testobject.ConditionType
import groovy.json.JsonSlurper
import groovy.json.JsonOutput

// S1-KAT-10 | Owner: S1 | Module: Registration
// Already registered email is rejected
// EP invalid: duplicate email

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

String email = 's1kat_' + System.currentTimeMillis() + '@test.com'
// create the user first through the API so the UI attempt is a duplicate
def conn = new URL(API + '/api/users/register').openConnection()
conn.setRequestMethod('POST')
conn.setDoOutput(true)
conn.setRequestProperty('Content-Type', 'application/json')
conn.getOutputStream().write(JsonOutput.toJson([username: 'seed_user', email: email, password: 'Pass1!xxxx', confirmPassword: 'Pass1!xxxx']).getBytes('UTF-8'))
WebUI.verifyEqual(conn.getResponseCode(), 201)

WebUI.openBrowser('')
try {
    WebUI.maximizeWindow()
    WebUI.navigateToUrl(WEB + '/register')
    WebUI.waitForElementVisible(byCss('#reg-username'), 10)
    WebUI.setText(byCss('#reg-username'), 'kaaaaa')
    WebUI.setText(byCss('#reg-email'), email)
    WebUI.setText(byCss('#reg-password'), 'Pass1!xxxx')
    WebUI.setText(byCss('#reg-confirm'), 'Pass1!xxxx')
    WebUI.click(byCss('#reg-submit'))
    WebUI.waitForElementVisible(byCss('#reg-error'), 10)
    String errText = WebUI.getText(byCss('#reg-error'))
    WebUI.verifyEqual(errText.contains('Email already exists'), true)
    WebUI.verifyEqual(WebUI.getUrl().endsWith('/register'), true)
} finally {
    WebUI.closeBrowser()
}
