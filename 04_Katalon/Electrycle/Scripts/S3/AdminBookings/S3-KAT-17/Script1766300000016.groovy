import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-17 | Admin bookings | approving one booking does not change another booking
try {
	String n1 = U.name('K17a')
	String n2 = U.name('K17b')
	U.newBooking(n1)
	U.newBooking(n2)
	U.openFresh('/managebooking')
	U.waitShow(U.row(n2))
	WebUI.click(U.btn(n1, 'Approve'))
	U.waitShow(U.statusCell(n1, 'approved'))
	U.waitShow(U.statusCell(n2, 'Pending'))
	U.shot('S3-KAT-17')
} finally {
	U.closeAndCleanup()
}
