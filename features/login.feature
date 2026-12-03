Feature: Login Suite

  @mobile-otp @smoke @sanity @regression
  Scenario: Verify mobile login screen
    Given the AMDS application is launched
    Then the mobile number field should be displayed
    And the Get OTP button should be displayed

  @mobile-otp @smoke @sanity @e2e @regression
  Scenario: Verify OTP and navigate to dashboard
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    And six OTP input fields should be displayed
    And the Verify OTP button should be displayed
    When I submit the received OTP
    Then the login success message should be displayed
    And the Let's get started button should be displayed
    When I tap Let's get started
    Then the dashboard should show the service selection heading

  @mobile-otp @sanity @regression
  Scenario: Require a mobile number before requesting an OTP
    Given the AMDS application is launched
    When I request OTP without entering a mobile number
    Then the required mobile number message should be displayed

  @mobile-otp @sanity @regression
  Scenario: Reject a malformed mobile number
    Given the AMDS application is launched
    When I enter a malformed mobile number and request OTP
    Then the invalid mobile number message should be displayed

  @mobile-otp @sanity @regression
  Scenario: Keep the OTP screen open when the OTP is incomplete
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    When I submit an incomplete OTP
    Then the OTP verification screen should be displayed

  @mobile-otp @sanity @regression
  Scenario: Reject an incorrect OTP
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    When I submit an incorrect OTP
    Then the invalid OTP message should be displayed

  @mobile-otp @e2e @regression
  Scenario: Resend OTP after the one-minute cooldown and complete login
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    And the resend cooldown should be active
    And resending OTP should be unavailable before one minute
    When I wait for the one-minute resend cooldown
    Then resending OTP should be available
    When I request a new OTP
    Then the resend cooldown should be active
    When I submit the received OTP
    Then the login success message should be displayed
    And the Let's get started button should be displayed
    When I tap Let's get started
    Then the dashboard should show the service selection heading

  @mobile-otp @sanity @regression
  Scenario: Edit the mobile number from the OTP page
    Given the AMDS application is launched
    When I enter my registered mobile number and request OTP
    Then the OTP verification screen should be displayed
    And the Edit mobile number option should be displayed
    When I choose to edit the mobile number
    Then the mobile number field should be displayed
    When I enter a random mobile number
    Then the mobile number field should show the changed number

  @email-setup @smoke @sanity @regression
  Scenario: Verify first-time email setup screen
    Given the AMDS application is launched
    Then the email address field should be displayed
    And the Set Password button should be displayed

  @email-setup @sanity @regression
  Scenario: Verify first-time password form and verification button
    Given the AMDS application is launched
    When I open first-time password setup for my registered email
    Then the password setup form should be displayed
    And the Send Verification Code button should be displayed

  @email-setup @sanity @regression
  Scenario: Require an email address before password setup
    Given the AMDS application is launched
    When I request password setup without entering an email address
    Then the required email address message should be displayed

  @email-setup @sanity @regression
  Scenario: Reject a malformed email address before password setup
    Given the AMDS application is launched
    When I enter a malformed email address and request password setup
    Then the invalid email address message should be displayed

  @email-setup @smoke @e2e @regression
  Scenario: Set a first-time email password, verify OTP, and open dashboard
    Given the AMDS application is launched
    When I start first-time email password setup and request a verification code
    Then the OTP verification screen should be displayed
    And six OTP input fields should be displayed
    And the Verify OTP button should be displayed
    When I submit the received OTP
    And I finish sign-in and open the dashboard if prompted
    Then the dashboard should show the service selection heading

  @email-password @smoke @sanity @regression
  Scenario: Verify email password sign-in screen
    Given the AMDS application is launched
    When I open email password sign-in for my registered email
    Then the password sign-in form should be displayed
    And the Forgot Password link should be displayed

  @email-password @smoke @e2e @regression
  Scenario: Sign in with the saved email password and open dashboard
    Given the AMDS application is launched
    When I sign in with my registered email and password
    And I finish sign-in and open the dashboard if prompted
    Then the dashboard should show the service selection heading

  @password-reset @smoke @sanity @regression
  Scenario: Verify OTP password reset screen
    Given the AMDS application is launched
    When I open password reset for my registered email
    Then the password reset form should be displayed
    And the Send Reset Code button should be displayed

  @password-reset @sanity @regression
  Scenario: Reject an incorrect password reset OTP
    Given the AMDS application is launched
    When I request an email password reset and submit an incorrect OTP
    Then the invalid OTP message should be displayed

  @password-reset @smoke @e2e @regression
  Scenario: Reset the email password with OTP and open dashboard
    Given the AMDS application is launched
    When I request a password reset code for my registered email
    Then the OTP verification screen should be displayed
    And six OTP input fields should be displayed
    And the Verify OTP button should be displayed
    When I submit the received OTP
    And I finish sign-in and open the dashboard if prompted
    Then the dashboard should show the service selection heading
