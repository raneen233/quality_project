import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-13 | Admin bookings | status path Pending to approved to completed on the same booking
try {
	String n = U.name('K13')
	U.newBooking(n)
	U.openFresh('/managebooking')
	U.waitShow(U.row(n))
	WebUI.click(U.btn(n, 'Approve'))
	U.waitShow(U.statusCell(n, 'approved'))
	WebUI.click(U.btn(n, 'Done'))
	U.waitShow(U.statusCell(n, 'completed'))
	U.shot('S3-KAT-13')
} finally {
	U.closeAndCleanup()
}
