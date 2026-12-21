package s2

import com.kms.katalon.core.configuration.RunConfiguration
import com.kms.katalon.core.model.FailureHandling
import com.kms.katalon.core.testobject.ConditionType
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.util.KeywordUtil
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import groovy.json.JsonOutput
import groovy.json.JsonSlurper

/**
 * Helpers for S2 (Login and My Bookings) Katalon cases S2-KAT-01 to S2-KAT-20.
 * Test objects are built here in code, so no Object Repository files are needed.
 * Setup (users, bookings) goes through the API and is not counted as cases.
 */
public class S2Keys {
    static final String BASE = System.getenv('BASE_URL') ?: 'http://localhost:5173'
    static final String API = System.getenv('API_URL') ?: 'http://localhost:5000'
    static final String PASSWORD = 'Pass1234'
    static final String RUN = Long.toString(System.currentTimeMillis(), 36)
    static int counter = 0

    // Messages (unicode escapes keep the file safe on any encoding)
    static final String MSG_LOGIN_OK = 'Login successful \u2705'
    static final String MSG_WRONG_PW = 'Wrong password \u274C'
    static final String MSG_NOT_FOUND = 'User not found \u274C'
    static final String MSG_PLEASE_LOGIN = 'Please login first \u274C'

    // ---- test objects ----
    static TestObject css(String selector) {
        TestObject to = new TestObject('css: ' + selector)
        to.addProperty('css', ConditionType.EQUALS, selector)
        return to
    }
    static TestObject xpath(String expression) {
        TestObject to = new TestObject('xpath: ' + expression)
        to.addProperty('xpath', ConditionType.EQUALS, expression)
        return to
    }
    static final TestObject EMAIL = css("input[type='email']")
    static final TestObject PASS = css("input[type='password']")
    static final TestObject LOGIN_BTN = css('form button')
    static final TestObject ERROR = css('p.text-danger')
    static final TestObject HI = css('nav#navbar span.fw-bold')
    static final TestObject LOGOUT = xpath("//nav//button[normalize-space()='Logout']")
    static final TestObject CARD_TITLE = css('.card h5')
    static final TestObject CANCEL = css('.card .btn-danger')
    static final TestObject BADGE = css('.card .badge')
    static final TestObject EMPTY = xpath("//p[contains(normalize-space(.), 'No bookings yet')]")

    // ---- API setup ----
    static Map api(String method, String path, Map body = null) {
        HttpURLConnection c = (HttpURLConnection) new URL(API + path).openConnection()
        c.setRequestMethod(method)
        c.setRequestProperty('Content-Type', 'application/json')
        if (body != null) {
            c.setDoOutput(true)
            c.getOutputStream().withWriter('UTF-8') { it << JsonOutput.toJson(body) }
        }
        int status = c.getResponseCode()
        InputStream s = status >= 400 ? c.getErrorStream() : c.getInputStream()
        String text = s != null ? s.getText('UTF-8') : ''
        def json = null
        try { json = new JsonSlurper().parseText(text) } catch (Exception e) { }
        return [status: status, json: json]
    }
    static String uniqueEmail(String tag) {
        counter++
        return "s2.kat.${tag}.${RUN}.${counter}@test.com".toString()
    }
    static String registerUser(String tag, String email = null) {
        String e = email ?: uniqueEmail(tag)
        api('POST', '/api/users/register', [username: 'S2 ' + tag, email: e, password: PASSWORD, confirmPassword: PASSWORD])
        return e
    }
    static Map firstService() {
        List list = api('GET', '/api/services').json
        if (list == null || list.isEmpty()) {
            KeywordUtil.markFailedAndStop('setup: no services. Run: node seedServices.js')
        }
        return list[0]
    }
    static Map createUser(String tag, int bookings = 0) {
        String email = registerUser(tag)
        Map login = api('POST', '/api/users/login', [email: email, password: PASSWORD]).json
        Map u = [email: email, id: login.user.id, username: login.user.username, role: login.user.role, token: login.token, bookingIds: []]
        if (bookings > 0) {
            String serviceId = firstService()._id
            for (int i = 0; i < bookings; i++) {
                Map b = api('POST', '/api/bookings', [userName: 'S2 Tester', phone: '01012345678', serviceId: serviceId, userId: u.id]).json
                u.bookingIds.add(b.booking._id)
            }
        }
        return u
    }
    static List bookingsOf(Map u) { return api('GET', '/api/bookings/' + u.id).json }

    // ---- browser helpers ----
    static void start() {
        WebUI.openBrowser('')
        WebUI.setViewPortSize(1400, 900)
    }
    static void stop() { WebUI.closeBrowser() }
    static Object js(String script) { return WebUI.executeJavaScript(script, null) }
    static String storage(String key) { return (String) js("return localStorage.getItem('" + key + "')") }

    // bounded polling wait (checks every 200 ms, fails the case on timeout)
    static void waitUntil(String what, int seconds, Closure<Boolean> condition) {
        long end = System.currentTimeMillis() + seconds * 1000L
        while (System.currentTimeMillis() < end) {
            if (condition.call()) { return }
            Thread.sleep(200)
        }
        KeywordUtil.markFailedAndStop('Timed out waiting for: ' + what)
    }
    static void check(boolean ok, String message) {
        if (!ok) { KeywordUtil.markFailedAndStop(message) }
    }
    static void waitForUrl(String expected) {
        waitUntil('URL ' + expected, 10) { WebUI.getUrl() == expected }
    }

    static void clearSession() {
        WebUI.navigateToUrl(BASE + '/login')
        WebUI.waitForElementPresent(EMAIL, 10)
        js('localStorage.clear()')
    }
    static void openLogin() {
        WebUI.navigateToUrl(BASE + '/login')
        WebUI.waitForElementPresent(EMAIL, 10)
    }
    static void submitLogin(String email, String password) {
        WebUI.setText(EMAIL, email)
        WebUI.setText(PASS, password)
        WebUI.click(LOGIN_BTN)
    }
    static void expectError(String message) {
        WebUI.waitForElementPresent(ERROR, 10)
        WebUI.verifyElementText(ERROR, message)
        WebUI.verifyEqual(WebUI.getUrl(), BASE + '/login')
    }
    // Accepts the first alert and returns its text. React StrictMode (npm run dev) can raise the same alert twice, so accept any that follow.
    static String acceptAlerts() {
        WebUI.verifyAlertPresent(10)
        String first = WebUI.getAlertText()
        WebUI.acceptAlert()
        while (WebUI.verifyAlertPresent(2, FailureHandling.OPTIONAL)) {
            WebUI.acceptAlert()
        }
        return first
    }

    // ---- My Bookings helpers ----
    static void openMyBookings(Map u) {
        WebUI.navigateToUrl(BASE + '/login')
        WebUI.waitForElementPresent(EMAIL, 10)
        String user = JsonOutput.toJson([id: u.id, username: u.username, email: u.email, role: u.role])
        js("localStorage.setItem('token', '" + u.token + "'); localStorage.setItem('loggedInUser', JSON.stringify(" + user + "))")
        WebUI.navigateToUrl(BASE + '/mybooking')
        waitBookingsLoaded()
    }
    // The page shows 'No bookings yet' before its fetch finishes, so wait for the response first.
    static void waitBookingsLoaded() {
        waitUntil('bookings response', 10) {
            js("return performance.getEntriesByType('resource').some(e => e.name.includes('/api/bookings/') && e.responseEnd > 0)") == true
        }
    }
    static int cardCount() { return ((Number) js("return document.querySelectorAll('.card').length")).intValue() }
    static void waitCards(int n) {
        waitUntil(n + ' card(s)', 10) { cardCount() == n }
    }
    static void waitEmptyMessage() { WebUI.waitForElementPresent(EMPTY, 10) }

    static void shot(String id) {
        String dir = RunConfiguration.getProjectDir() + '/Screenshots/S2'
        new File(dir).mkdirs()
        WebUI.takeScreenshot(dir + '/' + id + '-pass.png')
    }
}
