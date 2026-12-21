import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-18 | Admin bookings | status colours: approved is blue and completed is green
try {
	String n1 = U.name('K18a')
	String n2 = U.name('K18b')
	U.newBooking(n1)
	U.newBooking(n2)
	U.openFresh('/managebooking')
	U.waitShow(U.row(n2))
	WebUI.click(U.btn(n1, 'Approve'))
	WebUI.click(U.btn(n2, 'Done'))
	U.waitShow(U.statusCell(n1, 'approved'))
	U.waitShow(U.statusCell(n2, 'completed'))
	String blue = WebUI.getCSSValue(U.statusCell(n1, 'approved'), 'color')
	String green = WebUI.getCSSValue(U.statusCell(n2, 'completed'), 'color')
	U.check(blue == 'rgba(52, 152, 219, 1)', 'approved colour was ' + blue)
	U.check(green == 'rgba(46, 204, 113, 1)', 'completed colour was ' + green)
	U.shot('S3-KAT-18')
} finally {
	U.closeAndCleanup()
}
