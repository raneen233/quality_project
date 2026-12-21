import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-14 | Admin bookings | a completed booking can be approved again (completed to approved)
try {
	String n = U.name('K14')
	String id = U.newBooking(n)
	U.check(U.call('PUT', '/api/bookings/' + id, [status: 'completed']).status == 200, 'setup: PUT failed')
	U.openFresh('/managebooking')
	U.waitShow(U.statusCell(n, 'completed'))
	WebUI.click(U.btn(n, 'Approve'))
	U.waitShow(U.statusCell(n, 'approved'))
	U.shot('S3-KAT-14')
} finally {
	U.closeAndCleanup()
}
