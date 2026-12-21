package s3

import com.kms.katalon.core.configuration.RunConfiguration
import com.kms.katalon.core.testobject.ConditionType
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.util.KeywordUtil
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import groovy.json.JsonOutput
import groovy.json.JsonSlurper

/** Shared helpers for the S3 Katalon cases (password reset and admin bookings). */
class S3Util {
	static final String WEB = System.getenv('S3_WEB') ?: 'http://localhost:5173'
	static final String API = System.getenv('S3_API') ?: 'http://localhost:5000'
	static final int WAIT = 10
	static final String GHOST_ID = '64b000000000000000000000'
	static final String RUN = String.valueOf(System.currentTimeMillis()).takeRight(8)
	static final List<String> created = []
	static Map adminUserCache = null
	static Map serviceCache = null

	// ---------- test objects (built from XPath, so no Object Repository is needed) ----------
	static TestObject xp(String x) {
		TestObject o = new TestObject(x)
		o.addProperty('xpath', ConditionType.EQUALS, x)
		return o
	}
	static final TestObject EMAIL = xp("//input[@type='email'][@placeholder='Email']")
	static final TestObject NEXT_BTN = xp("//button[contains(normalize-space(.),'Next')]")
	static final TestObject NEW_PW = xp("//input[@placeholder='New Password']")
	static final TestObject CONFIRM_PW = xp("//input[@placeholder='Confirm New Password']")
	static final TestObject RESET_BTN = xp("//button[contains(normalize-space(.),'Reset Password')]")
	static final TestObject LOGIN_BTN = xp("//button[normalize-space()='Login']")
	static final TestObject LOGIN_PW = xp("//input[@type='password'][@placeholder='Password']")
	static final TestObject LOGOUT_LINK = xp("//aside//a[@href='/login'][contains(normalize-space(.),'Logout')]")

	static TestObject err(String text) { xp("//p[contains(@class,'text-danger')][normalize-space()='" + text + "']") }
	static TestObject step(String text) { xp("//p[contains(@class,'text-secondary')][contains(normalize-space(.),'" + text + "')]") }
	static TestObject row(String name) { xp("//tbody/tr[td[1][normalize-space()='" + name + "']]") }
	static TestObject btn(String name, String label) {
		xp("//tbody/tr[td[1][normalize-space()='" + name + "']]//button[normalize-space()='" + label + "']")
	}
	static TestObject statusCell(String name, String status) {
		xp("//tbody/tr[td[1][normalize-space()='" + name + "']]/td[4]/span[normalize-space()='" + status + "']")
	}
	static TestObject rowWith(String name, String phone, String service, String status) {
		xp("//tbody/tr[td[1][normalize-space()='" + name + "'] and td[2][normalize-space()='" + phone +
			"'] and td[3][normalize-space()='" + service + "'] and td[4]/span[normalize-space()='" + status + "']]")
	}

	// ---------- checks and waits (explicit waits only) ----------
	static void check(boolean condition, String message) {
		if (!condition) KeywordUtil.markFailedAndStop(message)
	}
	static void waitShow(TestObject o) { WebUI.waitForElementVisible(o, WAIT) }
	static void expectAlert(String expected) {
		check(WebUI.waitForAlert(WAIT), 'no alert appeared')
		String text = WebUI.getAlertText()
		WebUI.acceptAlert()
		check(text.trim() == expected, 'alert text was: ' + text)
	}
	static void expectUrl(String route) {
		String url = WebUI.getUrl()
		check(url == WEB + route, 'expected url ' + WEB + route + ' but was ' + url)
	}
	static String js(String script) { return WebUI.executeJavaScript(script, null) as String }

	// ---------- browser steps ----------
	static void openFresh(String route) {
		WebUI.openBrowser('')
		WebUI.maximizeWindow()
		WebUI.navigateToUrl(WEB + '/')
		WebUI.executeJavaScript('window.localStorage.clear()', null)
		WebUI.navigateToUrl(WEB + route)
	}
	static void startReset(String email) {
		openFresh('/forgot-password')
		WebUI.setText(EMAIL, email)
		WebUI.click(NEXT_BTN)
		waitShow(NEW_PW)
	}
	static void fillStep2(String a, String b) {
		WebUI.setText(NEW_PW, a)
		WebUI.setText(CONFIRM_PW, b)
		WebUI.click(RESET_BTN)
	}
	static void shot(String id) {
		String p = RunConfiguration.getProjectDir() + '/Screenshots/S3/' + id + '.png'
		new File(p).parentFile.mkdirs()
		WebUI.takeScreenshot(p)
	}
	static void closeAndCleanup() {
		try { WebUI.closeBrowser() } catch (Exception e) { }
		created.each { id -> try { call('DELETE', '/api/bookings/' + id, null) } catch (Exception e) { } }
		created.clear()
	}

	// ---------- API setup helpers (not counted as cases) ----------
	static Map call(String method, String path, Map body) {
		HttpURLConnection c = (HttpURLConnection) new URL(API + path).openConnection()
		c.setRequestMethod(method)
		c.setRequestProperty('Content-Type', 'application/json')
		c.setConnectTimeout(10000)
		c.setReadTimeout(10000)
		if (body != null) {
			c.setDoOutput(true)
			c.getOutputStream().withWriter('UTF-8') { it << JsonOutput.toJson(body) }
		}
		int code = c.getResponseCode()
		InputStream s = code >= 400 ? c.getErrorStream() : c.getInputStream()
		String text = s != null ? s.getText('UTF-8') : ''
		def parsed
		try { parsed = new JsonSlurper().parseText(text) } catch (Exception e) { parsed = text }
		return [status: code, body: parsed]
	}
	static Map registerUser(String tag) {
		String email = 's3.' + tag + '.' + System.currentTimeMillis() + '@test.com'
		Map r = call('POST', '/api/users/register',
			[username: 'S3 ' + tag, email: email, password: 'Pass1234', confirmPassword: 'Pass1234'])
		check(r.status == 201, 'setup: register failed ' + r.status)
		return [id: r.body.user.id, email: email, password: 'Pass1234']
	}
	static Map apiLogin(String email, String password) { call('POST', '/api/users/login', [email: email, password: password]) }
	static Map apiReset(String email, String pw) { call('POST', '/api/users/reset-password', [email: email, newPassword: pw]) }
	static Map adminUser() { if (adminUserCache == null) adminUserCache = registerUser('katadm'); return adminUserCache }
	static Map service() {
		if (serviceCache == null) {
			Map r = call('GET', '/api/services', null)
			check(r.status == 200 && r.body.size() > 0, 'setup: run node seedServices.js first')
			serviceCache = r.body[0]
		}
		return serviceCache
	}
	static String name(String k) { return 'KAT ' + RUN + ' ' + k }
	static String newBooking(String userName, String phone = '01012345678', Map user = null, String serviceId = null) {
		Map u = user ?: adminUser()
		Map r = call('POST', '/api/bookings',
			[userName: userName, phone: phone, serviceId: serviceId ?: service()._id, userId: u.id])
		check(r.status == 201, 'setup: booking failed ' + r.status)
		String id = r.body.booking._id
		created << id
		return id
	}
	static Map allBookings() { call('GET', '/api/bookings', null) }
}
