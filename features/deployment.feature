Feature: Deployment works
  Checks that run against the deployed site after every release.

  @deployed
  Scenario: The expected build is live
    When I request the deployed version
    Then it matches the commit that was deployed

  Scenario: Pages are served with security headers
    When I request the homepage headers
    Then the security headers are present

  Scenario: The comments service is connected to storage
    When I check the comments service health
    Then the service reports that it is healthy
    And the comments for a post can be loaded
    And a captcha challenge is available

  Scenario: Invalid comments are rejected
    When I submit a comment with a wrong captcha answer
    Then the comment is rejected

  Scenario: Anonymous visitors cannot moderate comments
    When an anonymous visitor opens the moderation page and API
    Then access is denied

  @staging
  Scenario: A submitted comment waits for approval
    When I submit a valid comment
    Then the comment is accepted for review
    And the comment is not publicly visible
