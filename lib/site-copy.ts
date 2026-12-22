// Public interface copy. Stable keys are stored in settings/site.
import { CONSULTING_ADVISORY_DEFAULTS, CONSULTING_ADVISORY_GROUP } from "./consulting-copy";
export const COPY_DEFAULTS = {
  ...CONSULTING_ADVISORY_DEFAULTS,
  "copy_contact_appointment_date": "Choose a date",
  "copy_contact_appointment_times": "Available times",
  "copy_contact_appointment_name": "Full name",
  "copy_contact_appointment_email": "Email address",
  "copy_contact_appointment_phone": "Phone / WhatsApp (optional)",
  "copy_contact_appointment_notes": "What would you like to discuss? (optional)",
  "copy_contact_appointment_submit": "Request free appointment",
  "copy_contact_appointment_success": "Request received",
  "copy_contact_appointment_no_slots": "No available times. Try another date.",

  "copy_training_enrollment_eyebrow": "Admissions",
  "copy_training_enrollment_heading": "Enroll in a course",
  "copy_training_enrollment_intro": "Choose an available course and share your details. We will contact you about admission, course timings and next steps.",
  "copy_training_enrollment_choose": "Select course",
  "copy_training_enrollment_placeholder": "Choose a course",
  "copy_training_enrollment_name": "Full name",
  "copy_training_enrollment_email": "Email address",
  "copy_training_enrollment_phone": "WhatsApp number",
  "copy_training_enrollment_notes": "Anything we should know? (optional)",
  "copy_training_enrollment_submit": "Submit enrollment request",
  "copy_training_enrollment_success": "Enrollment request received",
  "copy_training_enrollment_closed": "Admissions are currently closed",
  "copy_training_enrollment_closed_help": "You can still enquire about future training opportunities.",
  "copy_training_enrollment_contact": "Contact me about training",
  "copy_training_enrollment_explore": "Explore courses",

  "copy_home_paths_what_brings_you_here": "What brings you here?",
  "copy_home_about_about_us": "About me",
  "copy_home_affiliations_professional_affiliations": "Professional Affiliations",
  "copy_home_affiliations_organizations_i_have_worked_with_throughout_my_profess": "Organizations I have worked with throughout my professional journey.",
  "copy_home_method_a_simple_three_step_approach_from_clear_positioning_to": "A simple three-step approach, from clear positioning to measurable growth.",
  "copy_home_work_view_all_projects": "View All Projects",
  "copy_home_work_book_free_call": "Book a free call",
  "copy_home_work_view_all_work": "View all work",
  "copy_home_work_selected_projects_are_coming_soon": "Selected projects are coming soon.",
  "copy_home_courses_courses_are_coming_soon": "Courses are coming soon.",
  "copy_home_testimonials_watch_testimonial": "Watch testimonial",
  "copy_home_testimonials_testimonials": "Testimonials",
  "copy_home_testimonials_what_people_say_about_me": "What People Say About Me",
  "copy_home_guide_get_the_ai_marketing_starter_guide": "Get the AI Marketing Starter Guide",
  "copy_home_guide_a_short_guide_to_using_ai_in_your_marketing_enter_your": "A short guide to using AI in your marketing. Enter your email and I’ll send it over.",
  "copy_home_guide_email_address": "Email address",
  "copy_home_guide_send_me_the_guide": "Send me the guide",
  "copy_home_guide_thanks_i_ll_send_the_guide_to_your_email": "Thanks. I'll send the guide to your email.",
  "copy_home_insights_insights_articles": "Insights & Articles",
  "copy_home_insights_practical_insights_on_branding_ai_marketing_and_e_comm": "Practical insights on branding, AI, marketing and e-commerce.",
  "copy_home_insights_read_article": "Read Article",
  "copy_home_insights_view_all_articles": "View All Articles",
  "copy_home_activities_events_activities": "Events & Activities",
  "copy_home_activities_beyond_the_classroom_sharing_knowledge_building_connec": "Beyond the classroom — sharing knowledge, building connections and empowering communities.",
  "copy_home_activities_view_all_activities": "View All Activities",
  "copy_about_hero_and_navigation_current_role": "Current role",
  "copy_about_hero_and_navigation_responsibilities_impact": "Responsibilities & impact",
  "copy_about_links_my_story": "My story",
  "copy_about_links_professional_statement": "Professional statement",
  "copy_about_links_current_roles": "Current roles",
  "copy_about_links_past_experience": "Past experience",
  "copy_about_links_expertise": "Expertise",
  "copy_about_links_education": "Education",
  "copy_about_links_credentials": "Credentials",
  "copy_about_links_achievements": "Achievements",
  "copy_about_links_technical_skills": "Technical skills",
  "copy_about_links_curriculum_vitae": "Curriculum vitae",
  "copy_about_about_title_about_me": "About me",
  "copy_about_about_title_about": "About",
  "copy_about_about_title_book_free_call": "Book a free call",
  "copy_about_about_title_read_my_story": "Read my story",
  "copy_about_about_title_explore_my_profile": "Explore my profile",
  "copy_about_story_my_story": "My story",
  "copy_about_story_the_person_behind_the_work": "The person behind the work",
  "copy_about_statement_professional_statement": "Professional statement",
  "copy_about_current_what_i_do_now": "What I do now",
  "copy_about_current_professional_journey": "Professional journey",
  "copy_about_past_past_experience": "Past experience",
  "copy_about_past_professional_journey": "Professional journey",
  "copy_about_expertise_areas_of_expertise": "Areas of expertise",
  "copy_about_education_education": "Education",
  "copy_about_certifications_certifications_credentials": "Certifications & Credentials",
  "copy_about_certifications_continuous_learning": "Continuous learning",
  "copy_about_achievements_achievements_recognition": "Achievements & Recognition",
  "copy_about_skills_technical_skills": "Technical skills",
  "copy_about_cv_curriculum_vitae": "Curriculum vitae",
  "copy_about_cv_my_professional_profile": "My professional profile",
  "copy_about_cv_view_my_full_cv_or_download_the_latest_pdf": "View my full CV or download the latest PDF.",
  "copy_about_cv_view_and_download_cv": "View and download CV",
  "copy_about_certification_card_view_full_certificate": "View full certificate",
  "copy_about_certification_card_issued": "Issued:",
  "copy_about_certification_card_credential_id": "Credential ID:",
  "copy_about_certification_card_view_credential": "View Credential",
  "copy_consulting_hero_and_navigation_book_free_call": "Book a free call",
  "copy_consulting_chapters_services": "Services",
  "copy_consulting_chapters_challenges": "Challenges",
  "copy_consulting_chapters_approach": "Approach",
  "copy_consulting_chapters_selected_work": "Selected work",
  "copy_consulting_chapters_client_feedback": "Client feedback",
  "copy_consulting_chapters_faqs": "FAQs",
  "copy_consulting_consulting_home": "Home",
  "copy_consulting_consulting_consulting": "Consulting",
  "copy_consulting_consulting_strategy_systems_growth": "Strategy · Systems · Growth",
  "copy_consulting_consulting_explore_services": "Explore services",
  "copy_consulting_consulting_for_business_owners_and_teams_looking_for_a_clearer_di": "For business owners and teams looking for a clearer direction.",
  "copy_consulting_consulting_the_consulting_approach": "THE CONSULTING APPROACH",
  "copy_consulting_consulting_clarity_first": "Clarity first.",
  "copy_consulting_consulting_growth_with_purpose": "Growth with purpose.",
  "copy_consulting_consulting_from_direction_to_action": "From direction to action.",
  "copy_consulting_consulting_the_process": "The process",
  "copy_consulting_services_areas_of_focus": "Areas of focus",
  "copy_consulting_services_consulting_services": "Consulting services",
  "copy_consulting_services_explore_the_areas_where_i_can_help_your_business_find_": "Explore the areas where I can help your business find direction and build a practical plan.",
  "copy_consulting_problems_where_to_begin": "Where to begin",
  "copy_consulting_problems_problems_i_help_with": "Problems I help with",
  "copy_consulting_problems_recognize_a_challenge_in_your_own_business_a_conversat": "Recognize a challenge in your own business? A conversation is a useful starting point.",
  "copy_consulting_process_the_process": "The process",
  "copy_consulting_process_a_structured_approach_to_working_through_your_business": "A structured approach to working through your business priorities, one step at a time.",
  "copy_consulting_consulting_fit_find_the_right_fit": "Find the right fit",
  "copy_consulting_consulting_fit_guidance_or_execution": "Guidance or execution?",
  "copy_consulting_consulting_fit_choose_the_kind_of_support_your_business_needs": "Choose the kind of support your business needs.",
  "copy_consulting_consulting_fit_consulting": "Consulting",
  "copy_consulting_consulting_fit_strategy_and_a_practical_plan_that_you_and_your_team_c": "Strategy and a practical plan that you and your team can put into action.",
  "copy_consulting_consulting_fit_work_with_me_or_my_agency": "Work with me or my agency",
  "copy_consulting_consulting_fit_for_businesses_that_need_a_team_to_carry_out_brand_mar": "For businesses that need a team to carry out brand, marketing or e-commerce work.",
  "copy_consulting_consulting_fit_explore_agency_work": "Explore agency work",
  "copy_consulting_selected_work_portfolio": "Portfolio",
  "copy_consulting_selected_work_selected_work_case_studies": "Selected work & case studies",
  "copy_consulting_selected_work_view_all_projects": "View all projects",
  "copy_consulting_client_feedback_client_feedback": "Client feedback",
  "copy_consulting_client_feedback_what_clients_say": "What clients say",
  "copy_consulting_client_feedback_perspectives_from_people_i_have_worked_with": "Perspectives from people I have worked with.",
  "copy_consulting_client_feedback_watch_testimonial": "Watch testimonial",
  "copy_consulting_faq_good_to_know": "Good to know",
  "copy_consulting_faq_questions_about_consulting": "Questions about consulting",
  "copy_consulting_faq_have_something_else_in_mind_get_in_touch_and_we_can_ta": "Have something else in mind? Get in touch and we can talk it through.",
  "copy_consulting_faq_ask_a_question": "Ask a question",
  "copy_consulting_consulting_cta_let_s_talk_about_your_business": "Let's talk about your business",
  "copy_consulting_consulting_cta_ready_to_talk_it_through": "Ready to talk it through?",
  "copy_consulting_consulting_cta_a_free_call_is_the_easiest_way_to_see_if_we_re_a_fit": "A free call is the easiest way to see if we're a fit.",
  "copy_training_journey_choose_your_direction": "Choose your direction",
  "copy_training_journey_explore_the_courses_and_find_a_skill_that_fits_your_go": "Explore the courses and find a skill that fits your goals.",
  "copy_training_journey_explore_course_details": "Explore course details",
  "copy_training_journey_review_what_the_course_covers_and_choose_a_learning_fo": "Review what the course covers and choose a learning format that suits you.",
  "copy_training_journey_start_learning": "Start learning",
  "copy_training_journey_send_an_admission_enquiry_and_get_ready_to_start_learn": "Send an admission enquiry and get ready to start learning.",
  "copy_training_chapters_courses": "Courses",
  "copy_training_chapters_learning_challenges": "Learning challenges",
  "copy_training_chapters_learning_journey": "Learning journey",
  "copy_training_chapters_activities": "Activities",
  "copy_training_chapters_student_feedback": "Student feedback",
  "copy_training_chapters_faqs": "FAQs",
  "copy_training_training_home": "Home",
  "copy_training_training_training": "Training",
  "copy_training_training_training_practical_digital_skills": "Training & practical digital skills",
  "copy_training_training_explore_courses": "Explore courses",
  "copy_training_training_enroll_now": "Enroll now",
  "copy_training_training_listed_courses": "Listed courses",
  "copy_training_training_admissions_open": "Admissions open",
  "copy_training_training_build_skills": "Build skills.",
  "copy_training_training_create_your_next_opportunity": "Create your next opportunity.",
  "copy_training_training_get_in_touch_to_discuss_available_training_options": "Get in touch to discuss available training options.",
  "copy_training_courses_find_your_next_skill": "Find your next skill",
  "copy_training_courses_courses": "Courses",
  "copy_training_courses_explore_course_details_duration_and_admission_availabi": "Explore course details, duration and admission availability. Choose a course to send an enquiry.",
  "copy_training_learning_challenges_not_sure_where_to_begin": "Not sure where to begin?",
  "copy_training_learning_challenges_find_the_right_direction": "Find the right direction",
  "copy_training_learning_challenges_start_with_the_challenges_you_want_to_solve_then_choos": "Start with the challenges you want to solve, then choose a course that fits your goals.",
  "copy_training_learning_challenges_find_a_course": "Find a course",
  "copy_training_learning_journey_your_next_steps": "Your next steps",
  "copy_training_learning_journey_your_learning_journey": "Your learning journey",
  "copy_training_learning_journey_a_simple_path_from_choosing_a_course_to_getting_starte": "A simple path from choosing a course to getting started.",
  "copy_training_training_activities_beyond_the_classroom": "Beyond the classroom",
  "copy_training_training_activities_learning_in_action": "Learning in action",
  "copy_training_training_activities_view_all_activities": "View all activities",
  "copy_training_faq_good_to_know": "Good to know",
  "copy_training_faq_questions_about_training": "Questions about training",
  "copy_training_faq_have_another_question_about_a_course_or_admission": "Have another question about a course or admission?",
  "copy_training_faq_ask_me_directly": "Ask me directly",
  "copy_training_training_cta_take_the_next_step": "Take the next step",
  "copy_training_training_cta_ready_to_start_learning": "Ready to start learning?",
  "copy_training_training_cta_send_a_short_message_and_i_ll_reply_with_the_next_step": "Send a short message and I'll reply with the next steps.",
  "copy_training_training_cta_enroll_now": "Enroll now",
  "copy_training_training_catalogue_all_courses": "All courses",
  "copy_training_training_catalogue_admissions_open": "Admissions open",
  "copy_training_training_catalogue_found": "found",
  "copy_training_training_catalogue_no_courses_match_your_selection": "No courses match your selection.",
  "copy_training_training_catalogue_show_all_courses": "Show all courses",
  "copy_training_course_card_admission": "Admission",
  "copy_training_course_card_open": "Open",
  "copy_training_course_card_duration": "Duration:",
  "copy_training_course_card_view_details": "View Details",
  "copy_training_course_card_enquire_now": "Enquire Now",
  "copy_training_course_card_course_enquiry": "Course enquiry",
  "copy_training_course_card_share_your_details_and_we_will_get_back_to_you": "Share your details and we will get back to you.",
  "copy_training_detail_template_all_courses": "All courses",
  "copy_training_detail_template_training_courses": "Training & courses",
  "copy_training_detail_template_duration": "Duration:",
  "copy_training_detail_template_format": "Format:",
  "copy_training_detail_template_about_this_course": "About this course",
  "copy_training_detail_template_who_this_course_is_for": "Who this course is for",
  "copy_training_detail_template_what_you_can_learn": "What you can learn",
  "copy_training_detail_template_enquire_about_this_course": "Enquire about this course",
  "copy_training_detail_template_share_your_details_and_we_will_get_back_to_you": "Share your details and we will get back to you.",
  "copy_training_course_enquiry_form_thank_you_your_enquiry_has_been_received": "Thank you! Your enquiry has been received.",
  "copy_training_course_enquiry_form_we_will_contact_you_about": "We will contact you about",
  "copy_training_course_enquiry_form_selected_course": "Selected course",
  "copy_training_course_enquiry_form_your_name": "Your name",
  "copy_training_course_enquiry_form_whats_app_number": "WhatsApp number",
  "copy_training_course_enquiry_form_we_will_use_these_details_to_contact_you_about_this_co": "We will use these details to contact you about this course.",
  "copy_activities_activities_home": "Home",
  "copy_activities_activities_activities": "Activities",
  "copy_activities_activities_beyond_the_classroom": "Beyond the classroom",
  "copy_activities_activities_events": "Events &",
  "copy_activities_activities_sharing_knowledge_building_connections_and_empowering_": "Sharing knowledge, building connections and empowering communities through workshops, guest sessions, academic activities and professional engagements.",
  "copy_activities_activities_explore_activities": "Explore activities",
  "copy_activities_activities_invite_me": "Invite me",
  "copy_activities_activities_published_activities": "Published activities",
  "copy_activities_activities_activity_categories": "Activity categories",
  "copy_activities_activities_latest_published_activity": "Latest published activity",
  "copy_activities_activities_view_activity": "View activity",
  "copy_activities_activities_professional_engagements": "Professional engagements",
  "copy_activities_activities_learning_happens_beyond_the_classroom": "Learning happens beyond the classroom.",
  "copy_activities_activities_explore_activities_as_they_are_published_or_get_in_tou": "Explore activities as they are published, or get in touch to plan your next event.",
  "copy_activities_activity_archive_the_activity_archive": "The activity archive",
  "copy_activities_activity_archive_explore_activities": "Explore activities",
  "copy_activities_activity_archive_discover_workshops_meetups_and_other_professional_enga": "Discover workshops, meetups and other professional engagements.",
  "copy_activities_activity_archive_search_activities": "Search activities",
  "copy_activities_activity_archive_search": "Search",
  "copy_activities_activity_archive_clear_filters": "Clear filters",
  "copy_activities_activity_archive_view_activity": "View activity",
  "copy_activities_activity_archive_show_all_activities": "Show all activities",
  "copy_activities_invite_let_s_collaborate": "Let's collaborate",
  "copy_activities_invite_invite_me_to_your_next_event": "Invite me to your next event.",
  "copy_activities_invite_looking_for_a_guest_speaker_workshop_trainer_academic_": "Looking for a guest speaker, workshop trainer, academic evaluator or industry expert for your organization?",
  "copy_activities_invite_send_an_invitation": "Send an invitation",
  "copy_activities_activity_title_home": "Home",
  "copy_activities_activity_title_activities": "Activities",
  "copy_activities_activity_title_activity_details": "Activity details",
  "copy_activities_activity_title_all_activities": "All activities",
  "copy_activities_activity_title_view_photo_gallery": "View photo gallery",
  "copy_activities_activity_title_watch_video": "Watch video",
  "copy_activities_activity_details_the_experience": "The experience",
  "copy_activities_activity_details_about_this_activity": "About this activity",
  "copy_activities_activity_gallery_moments_from_the_event": "Moments from the event",
  "copy_activities_activity_gallery_photo_gallery": "Photo gallery",
  "copy_activities_activity_gallery_select_an_image_to_view_it_in_full": "· Select an image to view it in full.",
  "copy_activities_invite_let_s_discuss_a_workshop_guest_session_or_professional": "Let's discuss a workshop, guest session or professional engagement for your organization.",
  "copy_activities_invite_explore_more_activities": "Explore more activities",
  "copy_activities_activity_cards_view_activity": "View Activity",
  "copy_activities_activity_gallery_photo": "Photo",
  "copy_activities_activity_gallery_of": "of",
  "copy_work_steps_share_your_brief": "Share your brief",
  "copy_work_steps_tell_me_about_your_brand_priorities_and_the_outcomes_y": "Tell me about your brand, priorities and the outcomes you want.",
  "copy_work_steps_define_the_scope": "Define the scope",
  "copy_work_steps_discuss_the_deliverables_timeline_and_approach_before_": "Discuss the deliverables, timeline and approach before getting started.",
  "copy_work_steps_create_deliver": "Create & deliver",
  "copy_work_steps_move_from_the_agreed_direction_into_execution_and_revi": "Move from the agreed direction into execution and review the work together.",
  "copy_work_chapters_services": "Services",
  "copy_work_chapters_case_studies": "Case studies",
  "copy_work_chapters_project_process": "Project process",
  "copy_work_chapters_client_feedback": "Client feedback",
  "copy_work_work_home": "Home",
  "copy_work_work_work_with_me": "Work with me",
  "copy_work_work_creative_direction_digital_execution": "Creative direction · Digital execution",
  "copy_work_work_start_a_project": "Start a project",
  "copy_work_work_explore_my_work": "Explore my work",
  "copy_work_work_portfolio_projects": "Portfolio projects",
  "copy_work_work_service_areas": "Service areas",
  "copy_work_work_portfolio_spotlight": "Portfolio spotlight",
  "copy_work_work_view_case_study": "View case study",
  "copy_work_work_from_concept_to_execution": "From concept to execution",
  "copy_work_work_good_work_begins_with_a_clear_brief": "Good work begins with a clear brief.",
  "copy_work_work_let_s_discuss_what_your_business_needs_and_decide_how_": "Let's discuss what your business needs and decide how to move forward.",
  "copy_work_work_tell_me_about_your_project": "Tell me about your project",
  "copy_work_services_capabilities": "Capabilities",
  "copy_work_services_what_i_can_help_with": "What I can help with",
  "copy_work_services_explore_the_services_available_for_your_next_project": "Explore the services available for your next project.",
  "copy_work_work_portfolio": "Portfolio",
  "copy_work_work_selected_work_case_studies": "Selected Work & Case Studies",
  "copy_work_work_explore_the_projects_creative_direction_and_work_behin": "Explore the projects, creative direction and work behind the outcomes.",
  "copy_work_work_search_projects": "Search projects",
  "copy_work_work_search": "Search",
  "copy_work_work_clear_filters": "Clear filters",
  "copy_work_process_working_together": "Working together",
  "copy_work_process_from_brief_to_delivery": "From brief to delivery",
  "copy_work_process_a_clear_starting_point_for_your_next_collaboration": "A clear starting point for your next collaboration.",
  "copy_work_fit_the_right_kind_of_support": "The right kind of support",
  "copy_work_fit_need_direction_before_execution": "Need direction before execution?",
  "copy_work_fit_if_you_re_still_defining_your_strategy_start_with_cons": "If you're still defining your strategy, start with consulting. If you have a project ready to discuss, share your brief.",
  "copy_work_fit_explore_consulting": "Explore consulting",
  "copy_work_fit_start_a_project": "Start a project",
  "copy_work_client_feedback_client_feedback": "Client feedback",
  "copy_work_client_feedback_what_clients_say": "What clients say",
  "copy_work_client_feedback_watch_testimonial": "Watch testimonial",
  "copy_work_project_cta_let_s_collaborate": "Let's collaborate",
  "copy_work_project_cta_have_a_project_in_mind": "Have a project in mind?",
  "copy_work_project_cta_send_a_short_brief_and_i_ll_get_back_to_you_with_the_n": "Send a short brief and I'll get back to you with the next steps.",
  "copy_work_project_cta_start_a_project": "Start a project",
  "copy_work_detail_template_all_projects": "All projects",
  "copy_work_detail_template_case_study": "Case study",
  "copy_work_detail_template_visit_project": "Visit project",
  "copy_work_detail_template_in_this_case_study": "In this case study",
  "copy_work_detail_template_chapter": "Chapter",
  "copy_work_related_more_from_the_portfolio": "More from the portfolio",
  "copy_work_related_explore_other_projects": "Explore other projects",
  "copy_work_related_all_projects": "All projects",
  "copy_work_case_cta_let_s_collaborate": "Let's collaborate",
  "copy_work_case_cta_have_a_project_in_mind": "Have a project in mind?",
  "copy_work_case_cta_send_a_short_brief_and_i_ll_get_back_to_you": "Send a short brief and I'll get back to you.",
  "copy_work_case_cta_start_a_project": "Start a project",
  "copy_work_hero_and_navigation_selected_work": "Selected work",
  "copy_work_hero_and_navigation_view_case_study": "View Case Study",
  "copy_work_hero_and_navigation_view_project": "View Project",
  "copy_blog_blog_home": "Home",
  "copy_blog_blog_blog": "Blog",
  "copy_blog_blog_ideas_strategy_perspective": "Ideas · Strategy · Perspective",
  "copy_blog_blog_insights": "Insights &",
  "copy_blog_blog_perspectives": "Perspectives",
  "copy_blog_blog_short_practical_articles_on_brand_strategy_ai_marketin": "Short, practical articles on brand strategy, AI marketing and e-commerce — ideas you can put to work.",
  "copy_blog_blog_explore_articles": "Explore articles",
  "copy_blog_blog_book_free_call": "Book free call",
  "copy_blog_blog_articles": "Articles",
  "copy_blog_blog_topics": "Topics",
  "copy_blog_blog_latest_article": "Latest article",
  "copy_blog_blog_read_article": "Read article",
  "copy_blog_blog_ideas_worth_exploring": "Ideas worth exploring",
  "copy_blog_blog_a_space_for_practical_perspectives": "A space for practical perspectives.",
  "copy_blog_blog_new_articles_will_appear_here_as_they_are_published": "New articles will appear here as they are published.",
  "copy_blog_hero_and_navigation_put_ideas_into_practice": "Put ideas into practice",
  "copy_blog_hero_and_navigation_want_help_applying_what_you_ve_learned": "Want help applying what you've learned?",
  "copy_blog_hero_and_navigation_explore_consulting_or_find_the_right_training_for_your": "Explore consulting or find the right training for your next step.",
  "copy_blog_hero_and_navigation_explore_consulting": "Explore consulting",
  "copy_blog_hero_and_navigation_explore_training": "Explore training",
  "copy_blog_detail_template_home": "Home",
  "copy_blog_detail_template_blog": "Blog",
  "copy_blog_detail_template_article": "Article",
  "copy_blog_detail_template_in_this_article": "In this article",
  "copy_blog_detail_template_all_articles": "All articles",
  "copy_blog_detail_template_about_the_author": "About the author",
  "copy_blog_detail_template_based_in": ". Based in",
  "copy_blog_detail_template_explore_my_profile": "Explore my profile",
  "copy_blog_detail_template_back_to_articles": "Back to articles",
  "copy_blog_related_keep_exploring": "Keep exploring",
  "copy_blog_related_related_articles": "Related articles",
  "copy_blog_related_all_articles": "All articles",
  "copy_blog_detail_template_from_insight_to_action": "From insight to action",
  "copy_blog_detail_template_want_help_applying_this": "Want help applying this?",
  "copy_blog_detail_template_book_a_free_call_and_we_ll_look_at_your_situation": "Book a free call and we'll look at your situation.",
  "copy_blog_detail_template_book_free_call": "Book free call",
  "copy_blog_blog_card_min_read": "min read",
  "copy_blog_blog_card_read_article": "Read article",
  "copy_blog_articles_the_article_archive": "The article archive",
  "copy_blog_articles_explore_insights": "Explore insights",
  "copy_blog_articles_find_practical_ideas_for_your_next_project_campaign_or": "Find practical ideas for your next project, campaign or learning journey.",
  "copy_blog_articles_search_articles": "Search articles",
  "copy_blog_articles_search": "Search",
  "copy_blog_articles_clear_filters": "Clear filters",
  "copy_blog_articles_previous": "Previous",
  "copy_blog_articles_page": "Page",
  "copy_blog_articles_of": "of",
  "copy_blog_articles_next": "Next",
  "copy_contact_channels_start_a_conversation": "Start a conversation",
  "copy_contact_interests_consulting": "Consulting",
  "copy_contact_interests_brand_strategy_ai_marketing_and_business_direction": "Brand strategy, AI marketing and business direction.",
  "copy_contact_interests_training": "Training",
  "copy_contact_interests_courses_and_practical_digital_skills": "Courses and practical digital skills.",
  "copy_contact_interests_project_enquiries": "Project enquiries",
  "copy_contact_interests_creative_work_and_agency_collaboration": "Creative work and agency collaboration.",
  "copy_contact_interests_event_invitations": "Event invitations",
  "copy_contact_interests_workshops_guest_sessions_and_professional_engagements": "Workshops, guest sessions and professional engagements.",
  "copy_contact_contact_title_home": "Home",
  "copy_contact_contact_title_contact": "Contact",
  "copy_contact_contact_title_connect_collaborate_grow": "CONNECT · COLLABORATE · GROW",
  "copy_contact_contact_title_let_s_start_a": "Let's start a",
  "copy_contact_contact_title_conversation": "conversation",
  "copy_contact_contact_title_have_a_business_challenge_a_project_in_mind_or_a_quest": "Have a business challenge, a project in mind, or a question about training? Tell me what you need and let's find the right next step.",
  "copy_contact_contact_title_send_a_message": "Send a message",
  "copy_contact_contact_title_book_a_free_call": "Book a free call",
  "copy_contact_contact_direct_contact": "DIRECT CONTACT",
  "copy_contact_contact_let_s_connect": "Let's connect.",
  "copy_contact_contact_use_the_contact_form_below_to_get_in_touch": "Use the contact form below to get in touch.",
  "copy_contact_contact_follow_me": "FOLLOW ME",
  "copy_contact_contact_title_book_a_call": "Book a call",
  "copy_contact_contact_title_find_us": "Find me",
  "copy_contact_contact_title_ways_to_collaborate": "Ways to collaborate",
  "copy_contact_message_tell_me_what_you_need": "TELL ME WHAT YOU NEED",
  "copy_contact_message_how_can_i_help": "How can I help?",
  "copy_contact_message_choose_an_enquiry_topic_and_share_a_few_details_about_": "Choose an enquiry topic and share a few details about your goals.",
  "copy_contact_message_send_a_message": "Send a message",
  "copy_contact_message_fill_in_the_details_below": "Fill in the details below.",
  "copy_contact_message_book_a_free_call": "Book a free call",
  "copy_contact_message_talk_through_your_needs_and_next_steps": "Talk through your needs and next steps.",
  "copy_contact_message_open_booking_calendar": "Open booking calendar",
  "copy_contact_message_prefer_to_talk": "Prefer to talk?",
  "copy_contact_message_send_a_message_and_we_ll_arrange_a_suitable_time": "Send a message and we'll arrange a suitable time.",
  "copy_contact_message_request_a_call": "Book a free call",
  "copy_contact_message_before_you_get_in_touch": "BEFORE YOU GET IN TOUCH",
  "copy_contact_message_a_short_overview_of_your_goals_questions_or_project_re": "A short overview of your goals, questions or project requirements will help us make the conversation more productive.",
  "copy_contact_location_location": "LOCATION",
  "copy_contact_location_find_us": "Find me",
  "copy_contact_location_office_location": "Office location",
  "copy_contact_location_planning_a_visit_please_get_in_touch_to_arrange_a_meet": "Planning a visit? Please get in touch to arrange a meeting.",
  "copy_contact_location_get_directions": "Get directions",
  "copy_contact_enquiries_ways_to_collaborate": "WAYS TO COLLABORATE",
  "copy_contact_enquiries_find_the_right_direction": "Find the right direction",
  "copy_contact_contact_form_thanks_your_message_is_sent_i_ll_reply_by_email": "Thanks, your message is sent. I’ll reply by email.",
  "copy_contact_contact_form_name": "Name",
  "copy_contact_contact_form_email": "Email",
  "copy_contact_contact_form_what_is_this_about": "What is this about?",
  "copy_contact_contact_form_message": "Message",
  "copy_cv_hero_and_navigation_curriculum_vitae": "Curriculum vitae",
  "copy_cv_hero_and_navigation_generated_from_my_latest_professional_profile": "Generated from my latest professional profile.",
  "copy_cv_hero_and_navigation_download_cv_pdf": "Download CV (PDF)",
  "copy_cv_hero_and_navigation_if_the_preview_is_not_supported_by_your_browser_use_th": "If the preview is not supported by your browser, use the Download CV button to open the PDF.",
  "copy_global_footer_contact_me": "Contact Me",
  "copy_global_footer_quick_links": "Quick Links",
  "copy_global_footer_email": "Email",
  "copy_global_footer_phone": "Phone",
  "copy_global_footer_ready_to_transform_your_mindset": "Ready to Transform Your Mindset?",
  "copy_global_footer_subscribe": "Subscribe",
  "copy_global_footer_thanks_for_signing_up": "Thanks for signing up!",
  "copy_global_footer_follow_me": "Follow Me",
  "copy_global_footer_abdullah_naveed_all_rights_reserved": "Abdullah Naveed. All rights reserved.",
  "copy_home_affiliations_current": "Currently associated with",
  "copy_home_affiliations_past": "Previously associated with",
  "copy_home_testimonials_client": "For Businesses",
  "copy_home_testimonials_student": "For Students",
  "copy_global_nav_about": "About",
  "copy_global_nav_consulting": "Consulting",
  "copy_global_nav_training": "Training",
  "copy_global_nav_activities": "Activities",
  "copy_global_nav_work": "Work with me",
  "copy_global_nav_blog": "Blog",
  "copy_global_nav_contact": "Contact",
  "copy_global_nav_book": "Book a free call",
  "copy_global_lead_placeholder_guide": "Your email",
  "copy_global_lead_placeholder_footer": "Enter your email",
  "copy_home_work_case_heading": "Selected Work & Case Studies",
  "copy_work_detail_template_challenge": "Challenge",
  "copy_work_detail_template_strategy": "Strategy",
  "copy_work_detail_template_execution": "Execution",
  "copy_work_detail_template_results": "Results",
  "copy_work_detail_template_client": "Client",
  "copy_work_detail_template_category": "Category",
  "copy_activities_activity_title_date": "Date",
  "copy_activities_activity_title_organization": "Organization",
  "copy_activities_activity_title_role": "Role",
  "copy_activities_activity_title_location": "Location",
  "copy_contact_contact_form_send_message": "Send message",
  "copy_training_course_enquiry_form_send_enquiry": "Send enquiry",
  "copy_training_training_catalogue_search_placeholder": "Search courses"
} as const;
export type CopyKey = keyof typeof COPY_DEFAULTS;
export const COPY_KEYS = Object.keys(COPY_DEFAULTS) as CopyKey[];
export const COPY_GROUPS = [
  CONSULTING_ADVISORY_GROUP,
  {
    "id": "copy-home-paths",
    "page": "home",
    "title": "What brings you here?",
    "keys": [
      "copy_home_paths_what_brings_you_here"
    ]
  },
  {
    "id": "copy-home-about",
    "page": "home",
    "title": "About Us heading",
    "keys": [
      "copy_home_about_about_us"
    ]
  },
  {
    "id": "copy-home-affiliations",
    "page": "home",
    "title": "Professional Affiliations",
    "keys": [
      "copy_home_affiliations_professional_affiliations",
      "copy_home_affiliations_organizations_i_have_worked_with_throughout_my_profess",
      "copy_home_affiliations_current",
      "copy_home_affiliations_past"
    ]
  },
  {
    "id": "copy-home-method",
    "page": "home",
    "title": "How I Work introduction",
    "keys": [
      "copy_home_method_a_simple_three_step_approach_from_clear_positioning_to"
    ]
  },
  {
    "id": "copy-home-work",
    "page": "home",
    "title": "Selected Work & Case Studies",
    "keys": [
      "copy_home_work_view_all_projects",
      "copy_home_work_book_free_call",
      "copy_home_work_view_all_work",
      "copy_home_work_selected_projects_are_coming_soon",
      "copy_home_work_case_heading"
    ]
  },
  {
    "id": "copy-home-courses",
    "page": "home",
    "title": "Courses section",
    "keys": [
      "copy_home_courses_courses_are_coming_soon"
    ]
  },
  {
    "id": "copy-home-testimonials",
    "page": "home",
    "title": "Testimonials",
    "keys": [
      "copy_home_testimonials_watch_testimonial",
      "copy_home_testimonials_testimonials",
      "copy_home_testimonials_what_people_say_about_me",
      "copy_home_testimonials_client",
      "copy_home_testimonials_student"
    ]
  },
  {
    "id": "copy-home-guide",
    "page": "home",
    "title": "Free guide signup",
    "keys": [
      "copy_home_guide_get_the_ai_marketing_starter_guide",
      "copy_home_guide_a_short_guide_to_using_ai_in_your_marketing_enter_your",
      "copy_home_guide_email_address",
      "copy_home_guide_send_me_the_guide",
      "copy_home_guide_thanks_i_ll_send_the_guide_to_your_email"
    ]
  },
  {
    "id": "copy-home-insights",
    "page": "home",
    "title": "Insights",
    "keys": [
      "copy_home_insights_insights_articles",
      "copy_home_insights_practical_insights_on_branding_ai_marketing_and_e_comm",
      "copy_home_insights_read_article",
      "copy_home_insights_view_all_articles"
    ]
  },
  {
    "id": "copy-home-activities",
    "page": "home",
    "title": "Activities",
    "keys": [
      "copy_home_activities_events_activities",
      "copy_home_activities_beyond_the_classroom_sharing_knowledge_building_connec",
      "copy_home_activities_view_all_activities"
    ]
  },
  {
    "id": "copy-about-hero-and-navigation",
    "page": "about",
    "title": "Experience timeline labels",
    "keys": [
      "copy_about_hero_and_navigation_current_role",
      "copy_about_hero_and_navigation_responsibilities_impact"
    ]
  },
  {
    "id": "copy-about-links",
    "page": "about",
    "title": "Profile navigation",
    "keys": [
      "copy_about_links_my_story",
      "copy_about_links_professional_statement",
      "copy_about_links_current_roles",
      "copy_about_links_past_experience",
      "copy_about_links_expertise",
      "copy_about_links_education",
      "copy_about_links_credentials",
      "copy_about_links_achievements",
      "copy_about_links_technical_skills",
      "copy_about_links_curriculum_vitae"
    ]
  },
  {
    "id": "copy-about-about-title",
    "page": "about",
    "title": "About hero",
    "keys": [
      "copy_about_about_title_about_me",
      "copy_about_about_title_about",
      "copy_about_about_title_book_free_call",
      "copy_about_about_title_read_my_story",
      "copy_about_about_title_explore_my_profile"
    ]
  },
  {
    "id": "copy-about-story",
    "page": "about",
    "title": "Story",
    "keys": [
      "copy_about_story_my_story",
      "copy_about_story_the_person_behind_the_work"
    ]
  },
  {
    "id": "copy-about-statement",
    "page": "about",
    "title": "Statement",
    "keys": [
      "copy_about_statement_professional_statement"
    ]
  },
  {
    "id": "copy-about-current",
    "page": "about",
    "title": "Current",
    "keys": [
      "copy_about_current_what_i_do_now",
      "copy_about_current_professional_journey"
    ]
  },
  {
    "id": "copy-about-past",
    "page": "about",
    "title": "Past",
    "keys": [
      "copy_about_past_past_experience",
      "copy_about_past_professional_journey"
    ]
  },
  {
    "id": "copy-about-expertise",
    "page": "about",
    "title": "Expertise",
    "keys": [
      "copy_about_expertise_areas_of_expertise"
    ]
  },
  {
    "id": "copy-about-education",
    "page": "about",
    "title": "Education",
    "keys": [
      "copy_about_education_education"
    ]
  },
  {
    "id": "copy-about-certifications",
    "page": "about",
    "title": "Certifications",
    "keys": [
      "copy_about_certifications_certifications_credentials",
      "copy_about_certifications_continuous_learning"
    ]
  },
  {
    "id": "copy-about-achievements",
    "page": "about",
    "title": "Achievements",
    "keys": [
      "copy_about_achievements_achievements_recognition"
    ]
  },
  {
    "id": "copy-about-skills",
    "page": "about",
    "title": "Skills",
    "keys": [
      "copy_about_skills_technical_skills"
    ]
  },
  {
    "id": "copy-about-cv",
    "page": "about",
    "title": "Cv",
    "keys": [
      "copy_about_cv_curriculum_vitae",
      "copy_about_cv_my_professional_profile",
      "copy_about_cv_view_my_full_cv_or_download_the_latest_pdf",
      "copy_about_cv_view_and_download_cv"
    ]
  },
  {
    "id": "copy-about-certification-card",
    "page": "about",
    "title": "Credential card labels",
    "keys": [
      "copy_about_certification_card_view_full_certificate",
      "copy_about_certification_card_issued",
      "copy_about_certification_card_credential_id",
      "copy_about_certification_card_view_credential"
    ]
  },
  {
    "id": "copy-consulting-hero-and-navigation",
    "page": "consulting",
    "title": "Shared consultation button",
    "keys": [
      "copy_consulting_hero_and_navigation_book_free_call"
    ]
  },
  {
    "id": "copy-consulting-chapters",
    "page": "consulting",
    "title": "Chapters",
    "keys": [
      "copy_consulting_chapters_services",
      "copy_consulting_chapters_challenges",
      "copy_consulting_chapters_approach",
      "copy_consulting_chapters_selected_work",
      "copy_consulting_chapters_client_feedback",
      "copy_consulting_chapters_faqs"
    ]
  },
  {
    "id": "copy-consulting-consulting",
    "page": "consulting",
    "title": "Consulting hero & roadmap",
    "keys": [
      "copy_consulting_consulting_home",
      "copy_consulting_consulting_consulting",
      "copy_consulting_consulting_strategy_systems_growth",
      "copy_consulting_consulting_explore_services",
      "copy_consulting_consulting_for_business_owners_and_teams_looking_for_a_clearer_di",
      "copy_consulting_consulting_the_consulting_approach",
      "copy_consulting_consulting_clarity_first",
      "copy_consulting_consulting_growth_with_purpose",
      "copy_consulting_consulting_from_direction_to_action",
      "copy_consulting_consulting_the_process"
    ]
  },
  {
    "id": "copy-consulting-services",
    "page": "consulting",
    "title": "Services",
    "keys": [
      "copy_consulting_services_areas_of_focus",
      "copy_consulting_services_consulting_services",
      "copy_consulting_services_explore_the_areas_where_i_can_help_your_business_find_"
    ]
  },
  {
    "id": "copy-consulting-problems",
    "page": "consulting",
    "title": "Problems",
    "keys": [
      "copy_consulting_problems_where_to_begin",
      "copy_consulting_problems_problems_i_help_with",
      "copy_consulting_problems_recognize_a_challenge_in_your_own_business_a_conversat"
    ]
  },
  {
    "id": "copy-consulting-process",
    "page": "consulting",
    "title": "Process",
    "keys": [
      "copy_consulting_process_the_process",
      "copy_consulting_process_a_structured_approach_to_working_through_your_business"
    ]
  },
  {
    "id": "copy-consulting-consulting-fit",
    "page": "consulting",
    "title": "Consulting or agency",
    "keys": [
      "copy_consulting_consulting_fit_find_the_right_fit",
      "copy_consulting_consulting_fit_guidance_or_execution",
      "copy_consulting_consulting_fit_choose_the_kind_of_support_your_business_needs",
      "copy_consulting_consulting_fit_consulting",
      "copy_consulting_consulting_fit_strategy_and_a_practical_plan_that_you_and_your_team_c",
      "copy_consulting_consulting_fit_work_with_me_or_my_agency",
      "copy_consulting_consulting_fit_for_businesses_that_need_a_team_to_carry_out_brand_mar",
      "copy_consulting_consulting_fit_explore_agency_work"
    ]
  },
  {
    "id": "copy-consulting-selected-work",
    "page": "consulting",
    "title": "Selected work",
    "keys": [
      "copy_consulting_selected_work_portfolio",
      "copy_consulting_selected_work_selected_work_case_studies",
      "copy_consulting_selected_work_view_all_projects"
    ]
  },
  {
    "id": "copy-consulting-client-feedback",
    "page": "consulting",
    "title": "Client feedback",
    "keys": [
      "copy_consulting_client_feedback_client_feedback",
      "copy_consulting_client_feedback_what_clients_say",
      "copy_consulting_client_feedback_perspectives_from_people_i_have_worked_with",
      "copy_consulting_client_feedback_watch_testimonial"
    ]
  },
  {
    "id": "copy-consulting-faq",
    "page": "consulting",
    "title": "Faq",
    "keys": [
      "copy_consulting_faq_good_to_know",
      "copy_consulting_faq_questions_about_consulting",
      "copy_consulting_faq_have_something_else_in_mind_get_in_touch_and_we_can_ta",
      "copy_consulting_faq_ask_a_question"
    ]
  },
  {
    "id": "copy-consulting-consulting-cta",
    "page": "consulting",
    "title": "Final consultation CTA",
    "keys": [
      "copy_consulting_consulting_cta_let_s_talk_about_your_business",
      "copy_consulting_consulting_cta_ready_to_talk_it_through",
      "copy_consulting_consulting_cta_a_free_call_is_the_easiest_way_to_see_if_we_re_a_fit"
    ]
  },
  {
    "id": "copy-training-journey",
    "page": "training",
    "title": "Learning journey steps",
    "keys": [
      "copy_training_journey_choose_your_direction",
      "copy_training_journey_explore_the_courses_and_find_a_skill_that_fits_your_go",
      "copy_training_journey_explore_course_details",
      "copy_training_journey_review_what_the_course_covers_and_choose_a_learning_fo",
      "copy_training_journey_start_learning",
      "copy_training_journey_send_an_admission_enquiry_and_get_ready_to_start_learn"
    ]
  },
  {
    "id": "copy-training-chapters",
    "page": "training",
    "title": "Chapters",
    "keys": [
      "copy_training_chapters_courses",
      "copy_training_chapters_learning_challenges",
      "copy_training_chapters_learning_journey",
      "copy_training_chapters_activities",
      "copy_training_chapters_student_feedback",
      "copy_training_chapters_faqs"
    ]
  },
  {
    "id": "copy-training-training",
    "page": "training",
    "title": "Training hero",
    "keys": [
      "copy_training_training_home",
      "copy_training_training_training",
      "copy_training_training_training_practical_digital_skills",
      "copy_training_training_explore_courses",
      "copy_training_training_enroll_now",
      "copy_training_training_listed_courses",
      "copy_training_training_admissions_open",
      "copy_training_training_build_skills",
      "copy_training_training_create_your_next_opportunity",
      "copy_training_training_get_in_touch_to_discuss_available_training_options"
    ]
  },
  {
    "id": "copy-training-courses",
    "page": "training",
    "title": "Courses",
    "keys": [
      "copy_training_courses_find_your_next_skill",
      "copy_training_courses_courses",
      "copy_training_courses_explore_course_details_duration_and_admission_availabi"
    ]
  },
  {
    "id": "copy-training-learning-challenges",
    "page": "training",
    "title": "Learning challenges",
    "keys": [
      "copy_training_learning_challenges_not_sure_where_to_begin",
      "copy_training_learning_challenges_find_the_right_direction",
      "copy_training_learning_challenges_start_with_the_challenges_you_want_to_solve_then_choos",
      "copy_training_learning_challenges_find_a_course"
    ]
  },
  {
    "id": "copy-training-learning-journey",
    "page": "training",
    "title": "Learning journey",
    "keys": [
      "copy_training_learning_journey_your_next_steps",
      "copy_training_learning_journey_your_learning_journey",
      "copy_training_learning_journey_a_simple_path_from_choosing_a_course_to_getting_starte"
    ]
  },
  {
    "id": "copy-training-training-activities",
    "page": "training",
    "title": "Learning in action",
    "keys": [
      "copy_training_training_activities_beyond_the_classroom",
      "copy_training_training_activities_learning_in_action",
      "copy_training_training_activities_view_all_activities"
    ]
  },
  {
    "id": "copy-training-faq",
    "page": "training",
    "title": "Faq",
    "keys": [
      "copy_training_faq_good_to_know",
      "copy_training_faq_questions_about_training",
      "copy_training_faq_have_another_question_about_a_course_or_admission",
      "copy_training_faq_ask_me_directly"
    ]
  },
  {
    "id": "copy-training-training-cta",
    "page": "training",
    "title": "Enrollment CTA",
    "keys": [
      "copy_training_training_cta_take_the_next_step",
      "copy_training_training_cta_ready_to_start_learning",
      "copy_training_training_cta_send_a_short_message_and_i_ll_reply_with_the_next_step",
      "copy_training_training_cta_enroll_now"
    ]
  },
  {
    "id": "copy-training-training-catalogue",
    "page": "training",
    "title": "Course search & filters",
    "keys": [
      "copy_training_training_catalogue_all_courses",
      "copy_training_training_catalogue_admissions_open",
      "copy_training_training_catalogue_found",
      "copy_training_training_catalogue_no_courses_match_your_selection",
      "copy_training_training_catalogue_show_all_courses",
      "copy_training_training_catalogue_search_placeholder"
    ]
  },
  {
    "id": "copy-training-course-card",
    "page": "training",
    "title": "Course card",
    "keys": [
      "copy_training_course_card_admission",
      "copy_training_course_card_open",
      "copy_training_course_card_duration",
      "copy_training_course_card_view_details",
      "copy_training_course_card_enquire_now",
      "copy_training_course_card_course_enquiry",
      "copy_training_course_card_share_your_details_and_we_will_get_back_to_you"
    ]
  },
  {
    "id": "copy-training-detail-template",
    "page": "training",
    "title": "Detail template",
    "keys": [
      "copy_training_detail_template_all_courses",
      "copy_training_detail_template_training_courses",
      "copy_training_detail_template_duration",
      "copy_training_detail_template_format",
      "copy_training_detail_template_about_this_course",
      "copy_training_detail_template_who_this_course_is_for",
      "copy_training_detail_template_what_you_can_learn",
      "copy_training_detail_template_enquire_about_this_course",
      "copy_training_detail_template_share_your_details_and_we_will_get_back_to_you"
    ]
  },
  {
    "id": "copy-training-course-enquiry-form",
    "page": "training",
    "title": "Course enquiry form",
    "keys": [
      "copy_training_course_enquiry_form_thank_you_your_enquiry_has_been_received",
      "copy_training_course_enquiry_form_we_will_contact_you_about",
      "copy_training_course_enquiry_form_selected_course",
      "copy_training_course_enquiry_form_your_name",
      "copy_training_course_enquiry_form_whats_app_number",
      "copy_training_course_enquiry_form_we_will_use_these_details_to_contact_you_about_this_co",
      "copy_training_course_enquiry_form_send_enquiry"
    ]
  },
  {
    "id": "copy-activities-activities",
    "page": "activities",
    "title": "Activities hero",
    "keys": [
      "copy_activities_activities_home",
      "copy_activities_activities_activities",
      "copy_activities_activities_beyond_the_classroom",
      "copy_activities_activities_events",
      "copy_activities_activities_sharing_knowledge_building_connections_and_empowering_",
      "copy_activities_activities_explore_activities",
      "copy_activities_activities_invite_me",
      "copy_activities_activities_published_activities",
      "copy_activities_activities_activity_categories",
      "copy_activities_activities_latest_published_activity",
      "copy_activities_activities_view_activity",
      "copy_activities_activities_professional_engagements",
      "copy_activities_activities_learning_happens_beyond_the_classroom",
      "copy_activities_activities_explore_activities_as_they_are_published_or_get_in_tou"
    ]
  },
  {
    "id": "copy-activities-activity-archive",
    "page": "activities",
    "title": "Activity archive",
    "keys": [
      "copy_activities_activity_archive_the_activity_archive",
      "copy_activities_activity_archive_explore_activities",
      "copy_activities_activity_archive_discover_workshops_meetups_and_other_professional_enga",
      "copy_activities_activity_archive_search_activities",
      "copy_activities_activity_archive_search",
      "copy_activities_activity_archive_clear_filters",
      "copy_activities_activity_archive_view_activity",
      "copy_activities_activity_archive_show_all_activities"
    ]
  },
  {
    "id": "copy-activities-invite",
    "page": "activities",
    "title": "Event invitation CTA",
    "keys": [
      "copy_activities_invite_let_s_collaborate",
      "copy_activities_invite_invite_me_to_your_next_event",
      "copy_activities_invite_looking_for_a_guest_speaker_workshop_trainer_academic_",
      "copy_activities_invite_send_an_invitation",
      "copy_activities_invite_let_s_discuss_a_workshop_guest_session_or_professional",
      "copy_activities_invite_explore_more_activities"
    ]
  },
  {
    "id": "copy-activities-activity-title",
    "page": "activities",
    "title": "Activity detail hero & information",
    "keys": [
      "copy_activities_activity_title_home",
      "copy_activities_activity_title_activities",
      "copy_activities_activity_title_activity_details",
      "copy_activities_activity_title_all_activities",
      "copy_activities_activity_title_view_photo_gallery",
      "copy_activities_activity_title_watch_video",
      "copy_activities_activity_title_date",
      "copy_activities_activity_title_organization",
      "copy_activities_activity_title_role",
      "copy_activities_activity_title_location"
    ]
  },
  {
    "id": "copy-activities-activity-details",
    "page": "activities",
    "title": "Activity details",
    "keys": [
      "copy_activities_activity_details_the_experience",
      "copy_activities_activity_details_about_this_activity"
    ]
  },
  {
    "id": "copy-activities-activity-gallery",
    "page": "activities",
    "title": "Activity gallery",
    "keys": [
      "copy_activities_activity_gallery_moments_from_the_event",
      "copy_activities_activity_gallery_photo_gallery",
      "copy_activities_activity_gallery_select_an_image_to_view_it_in_full",
      "copy_activities_activity_gallery_photo",
      "copy_activities_activity_gallery_of"
    ]
  },
  {
    "id": "copy-activities-activity-cards",
    "page": "activities",
    "title": "Activity cards",
    "keys": [
      "copy_activities_activity_cards_view_activity"
    ]
  },
  {
    "id": "copy-work-steps",
    "page": "work",
    "title": "Project process steps",
    "keys": [
      "copy_work_steps_share_your_brief",
      "copy_work_steps_tell_me_about_your_brand_priorities_and_the_outcomes_y",
      "copy_work_steps_define_the_scope",
      "copy_work_steps_discuss_the_deliverables_timeline_and_approach_before_",
      "copy_work_steps_create_deliver",
      "copy_work_steps_move_from_the_agreed_direction_into_execution_and_revi"
    ]
  },
  {
    "id": "copy-work-chapters",
    "page": "work",
    "title": "Chapters",
    "keys": [
      "copy_work_chapters_services",
      "copy_work_chapters_case_studies",
      "copy_work_chapters_project_process",
      "copy_work_chapters_client_feedback"
    ]
  },
  {
    "id": "copy-work-work",
    "page": "work",
    "title": "Work With Me hero / portfolio",
    "keys": [
      "copy_work_work_home",
      "copy_work_work_work_with_me",
      "copy_work_work_creative_direction_digital_execution",
      "copy_work_work_start_a_project",
      "copy_work_work_explore_my_work",
      "copy_work_work_portfolio_projects",
      "copy_work_work_service_areas",
      "copy_work_work_portfolio_spotlight",
      "copy_work_work_view_case_study",
      "copy_work_work_from_concept_to_execution",
      "copy_work_work_good_work_begins_with_a_clear_brief",
      "copy_work_work_let_s_discuss_what_your_business_needs_and_decide_how_",
      "copy_work_work_tell_me_about_your_project",
      "copy_work_work_portfolio",
      "copy_work_work_selected_work_case_studies",
      "copy_work_work_explore_the_projects_creative_direction_and_work_behin",
      "copy_work_work_search_projects",
      "copy_work_work_search",
      "copy_work_work_clear_filters"
    ]
  },
  {
    "id": "copy-work-services",
    "page": "work",
    "title": "Services",
    "keys": [
      "copy_work_services_capabilities",
      "copy_work_services_what_i_can_help_with",
      "copy_work_services_explore_the_services_available_for_your_next_project"
    ]
  },
  {
    "id": "copy-work-process",
    "page": "work",
    "title": "Process",
    "keys": [
      "copy_work_process_working_together",
      "copy_work_process_from_brief_to_delivery",
      "copy_work_process_a_clear_starting_point_for_your_next_collaboration"
    ]
  },
  {
    "id": "copy-work-fit",
    "page": "work",
    "title": "Fit",
    "keys": [
      "copy_work_fit_the_right_kind_of_support",
      "copy_work_fit_need_direction_before_execution",
      "copy_work_fit_if_you_re_still_defining_your_strategy_start_with_cons",
      "copy_work_fit_explore_consulting",
      "copy_work_fit_start_a_project"
    ]
  },
  {
    "id": "copy-work-client-feedback",
    "page": "work",
    "title": "Client feedback",
    "keys": [
      "copy_work_client_feedback_client_feedback",
      "copy_work_client_feedback_what_clients_say",
      "copy_work_client_feedback_watch_testimonial"
    ]
  },
  {
    "id": "copy-work-project-cta",
    "page": "work",
    "title": "Project enquiry CTA",
    "keys": [
      "copy_work_project_cta_let_s_collaborate",
      "copy_work_project_cta_have_a_project_in_mind",
      "copy_work_project_cta_send_a_short_brief_and_i_ll_get_back_to_you_with_the_n",
      "copy_work_project_cta_start_a_project"
    ]
  },
  {
    "id": "copy-work-detail-template",
    "page": "work",
    "title": "Case study details",
    "keys": [
      "copy_work_detail_template_all_projects",
      "copy_work_detail_template_case_study",
      "copy_work_detail_template_visit_project",
      "copy_work_detail_template_in_this_case_study",
      "copy_work_detail_template_chapter",
      "copy_work_detail_template_challenge",
      "copy_work_detail_template_strategy",
      "copy_work_detail_template_execution",
      "copy_work_detail_template_results",
      "copy_work_detail_template_client",
      "copy_work_detail_template_category"
    ]
  },
  {
    "id": "copy-work-related",
    "page": "work",
    "title": "Related",
    "keys": [
      "copy_work_related_more_from_the_portfolio",
      "copy_work_related_explore_other_projects",
      "copy_work_related_all_projects"
    ]
  },
  {
    "id": "copy-work-case-cta",
    "page": "work",
    "title": "Case study CTA",
    "keys": [
      "copy_work_case_cta_let_s_collaborate",
      "copy_work_case_cta_have_a_project_in_mind",
      "copy_work_case_cta_send_a_short_brief_and_i_ll_get_back_to_you",
      "copy_work_case_cta_start_a_project"
    ]
  },
  {
    "id": "copy-work-hero-and-navigation",
    "page": "work",
    "title": "Hero and navigation",
    "keys": [
      "copy_work_hero_and_navigation_selected_work",
      "copy_work_hero_and_navigation_view_case_study",
      "copy_work_hero_and_navigation_view_project"
    ]
  },
  {
    "id": "copy-blog-blog",
    "page": "blog",
    "title": "Blog hero",
    "keys": [
      "copy_blog_blog_home",
      "copy_blog_blog_blog",
      "copy_blog_blog_ideas_strategy_perspective",
      "copy_blog_blog_insights",
      "copy_blog_blog_perspectives",
      "copy_blog_blog_short_practical_articles_on_brand_strategy_ai_marketin",
      "copy_blog_blog_explore_articles",
      "copy_blog_blog_book_free_call",
      "copy_blog_blog_articles",
      "copy_blog_blog_topics",
      "copy_blog_blog_latest_article",
      "copy_blog_blog_read_article",
      "copy_blog_blog_ideas_worth_exploring",
      "copy_blog_blog_a_space_for_practical_perspectives",
      "copy_blog_blog_new_articles_will_appear_here_as_they_are_published"
    ]
  },
  {
    "id": "copy-blog-hero-and-navigation",
    "page": "blog",
    "title": "Blog final CTA",
    "keys": [
      "copy_blog_hero_and_navigation_put_ideas_into_practice",
      "copy_blog_hero_and_navigation_want_help_applying_what_you_ve_learned",
      "copy_blog_hero_and_navigation_explore_consulting_or_find_the_right_training_for_your",
      "copy_blog_hero_and_navigation_explore_consulting",
      "copy_blog_hero_and_navigation_explore_training"
    ]
  },
  {
    "id": "copy-blog-detail-template",
    "page": "blog",
    "title": "Article details & author",
    "keys": [
      "copy_blog_detail_template_home",
      "copy_blog_detail_template_blog",
      "copy_blog_detail_template_article",
      "copy_blog_detail_template_in_this_article",
      "copy_blog_detail_template_all_articles",
      "copy_blog_detail_template_about_the_author",
      "copy_blog_detail_template_based_in",
      "copy_blog_detail_template_explore_my_profile",
      "copy_blog_detail_template_back_to_articles",
      "copy_blog_detail_template_from_insight_to_action",
      "copy_blog_detail_template_want_help_applying_this",
      "copy_blog_detail_template_book_a_free_call_and_we_ll_look_at_your_situation",
      "copy_blog_detail_template_book_free_call"
    ]
  },
  {
    "id": "copy-blog-related",
    "page": "blog",
    "title": "Related",
    "keys": [
      "copy_blog_related_keep_exploring",
      "copy_blog_related_related_articles",
      "copy_blog_related_all_articles"
    ]
  },
  {
    "id": "copy-blog-blog-card",
    "page": "blog",
    "title": "Blog card",
    "keys": [
      "copy_blog_blog_card_min_read",
      "copy_blog_blog_card_read_article"
    ]
  },
  {
    "id": "copy-blog-articles",
    "page": "blog",
    "title": "Article archive",
    "keys": [
      "copy_blog_articles_the_article_archive",
      "copy_blog_articles_explore_insights",
      "copy_blog_articles_find_practical_ideas_for_your_next_project_campaign_or",
      "copy_blog_articles_search_articles",
      "copy_blog_articles_search",
      "copy_blog_articles_clear_filters",
      "copy_blog_articles_previous",
      "copy_blog_articles_page",
      "copy_blog_articles_of",
      "copy_blog_articles_next"
    ]
  },
  {
    "id": "copy-contact-channels",
    "page": "contact",
    "title": "Channels",
    "keys": [
      "copy_contact_channels_start_a_conversation"
    ]
  },
  {
    "id": "copy-contact-interests",
    "page": "contact",
    "title": "Collaboration cards",
    "keys": [
      "copy_contact_interests_consulting",
      "copy_contact_interests_brand_strategy_ai_marketing_and_business_direction",
      "copy_contact_interests_training",
      "copy_contact_interests_courses_and_practical_digital_skills",
      "copy_contact_interests_project_enquiries",
      "copy_contact_interests_creative_work_and_agency_collaboration",
      "copy_contact_interests_event_invitations",
      "copy_contact_interests_workshops_guest_sessions_and_professional_engagements"
    ]
  },
  {
    "id": "copy-contact-contact-title",
    "page": "contact",
    "title": "Contact hero",
    "keys": [
      "copy_contact_contact_title_home",
      "copy_contact_contact_title_contact",
      "copy_contact_contact_title_connect_collaborate_grow",
      "copy_contact_contact_title_let_s_start_a",
      "copy_contact_contact_title_conversation",
      "copy_contact_contact_title_have_a_business_challenge_a_project_in_mind_or_a_quest",
      "copy_contact_contact_title_send_a_message",
      "copy_contact_contact_title_book_a_free_call",
      "copy_contact_contact_title_book_a_call",
      "copy_contact_contact_title_find_us",
      "copy_contact_contact_title_ways_to_collaborate"
    ]
  },
  {
    "id": "copy-contact-contact",
    "page": "contact",
    "title": "Direct contact panel",
    "keys": [
      "copy_contact_contact_direct_contact",
      "copy_contact_contact_let_s_connect",
      "copy_contact_contact_use_the_contact_form_below_to_get_in_touch",
      "copy_contact_contact_follow_me"
    ]
  },
  {
    "id": "copy-contact-message",
    "page": "contact",
    "title": "Message form & booking section",
    "keys": [
      "copy_contact_message_tell_me_what_you_need",
      "copy_contact_message_how_can_i_help",
      "copy_contact_message_choose_an_enquiry_topic_and_share_a_few_details_about_",
      "copy_contact_message_send_a_message",
      "copy_contact_message_fill_in_the_details_below",
      "copy_contact_message_book_a_free_call",
      "copy_contact_message_talk_through_your_needs_and_next_steps",
      "copy_contact_message_open_booking_calendar",
      "copy_contact_message_prefer_to_talk",
      "copy_contact_message_send_a_message_and_we_ll_arrange_a_suitable_time",
      "copy_contact_message_request_a_call",
      "copy_contact_message_before_you_get_in_touch",
      "copy_contact_message_a_short_overview_of_your_goals_questions_or_project_re"
    ]
  },
  {
    "id": "copy-contact-location",
    "page": "contact",
    "title": "Google Maps section",
    "keys": [
      "copy_contact_location_location",
      "copy_contact_location_find_us",
      "copy_contact_location_office_location",
      "copy_contact_location_planning_a_visit_please_get_in_touch_to_arrange_a_meet",
      "copy_contact_location_get_directions"
    ]
  },
  {
    "id": "copy-contact-enquiries",
    "page": "contact",
    "title": "Collaboration heading",
    "keys": [
      "copy_contact_enquiries_ways_to_collaborate",
      "copy_contact_enquiries_find_the_right_direction"
    ]
  },
  {
    "id": "copy-contact-contact-form",
    "page": "contact",
    "title": "Contact form",
    "keys": [
      "copy_contact_contact_form_thanks_your_message_is_sent_i_ll_reply_by_email",
      "copy_contact_contact_form_name",
      "copy_contact_contact_form_email",
      "copy_contact_contact_form_what_is_this_about",
      "copy_contact_contact_form_message",
      "copy_contact_contact_form_send_message"
    ]
  },
  {
    "id": "copy-cv-hero-and-navigation",
    "page": "cv",
    "title": "CV preview & download",
    "keys": [
      "copy_cv_hero_and_navigation_curriculum_vitae",
      "copy_cv_hero_and_navigation_generated_from_my_latest_professional_profile",
      "copy_cv_hero_and_navigation_download_cv_pdf",
      "copy_cv_hero_and_navigation_if_the_preview_is_not_supported_by_your_browser_use_th"
    ]
  },
  {
    "id": "copy-global-footer",
    "page": "global",
    "title": "Footer headings & signup",
    "keys": [
      "copy_global_footer_contact_me",
      "copy_global_footer_quick_links",
      "copy_global_footer_email",
      "copy_global_footer_phone",
      "copy_global_footer_ready_to_transform_your_mindset",
      "copy_global_footer_subscribe",
      "copy_global_footer_thanks_for_signing_up",
      "copy_global_footer_follow_me",
      "copy_global_footer_abdullah_naveed_all_rights_reserved"
    ]
  },
  {
    "id": "copy-global-navigation",
    "page": "global",
    "title": "Header and footer menu labels",
    "keys": [
      "copy_global_nav_about",
      "copy_global_nav_consulting",
      "copy_global_nav_training",
      "copy_global_nav_activities",
      "copy_global_nav_work",
      "copy_global_nav_blog",
      "copy_global_nav_contact",
      "copy_global_nav_book"
    ]
  },
  {
    "id": "copy-global-lead-form",
    "page": "global",
    "title": "Email field placeholders",
    "keys": [
      "copy_global_lead_placeholder_guide",
      "copy_global_lead_placeholder_footer"
    ]
  },
  {
  "id": "copy-training-enrollment",
  "page": "training",
  "title": "Enrollment form",
  "keys": [
    "copy_training_enrollment_eyebrow",
    "copy_training_enrollment_heading",
    "copy_training_enrollment_intro",
    "copy_training_enrollment_choose",
    "copy_training_enrollment_placeholder",
    "copy_training_enrollment_name",
    "copy_training_enrollment_email",
    "copy_training_enrollment_phone",
    "copy_training_enrollment_notes",
    "copy_training_enrollment_submit",
    "copy_training_enrollment_success",
    "copy_training_enrollment_closed",
    "copy_training_enrollment_closed_help",
    "copy_training_enrollment_contact",
    "copy_training_enrollment_explore"
  ]
},
  {
  "id": "copy-contact-appointment",
  "page": "contact",
  "title": "Appointment form",
  "keys": [
    "copy_contact_appointment_date",
    "copy_contact_appointment_times",
    "copy_contact_appointment_name",
    "copy_contact_appointment_email",
    "copy_contact_appointment_phone",
    "copy_contact_appointment_notes",
    "copy_contact_appointment_submit",
    "copy_contact_appointment_success",
    "copy_contact_appointment_no_slots"
  ]
}
] as const;
