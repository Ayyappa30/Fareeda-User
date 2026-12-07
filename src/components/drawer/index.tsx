// core
import React, {useState} from 'react';
import {ScrollView, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';

// styles and themes
import {styles} from './styles';
import {COLORS, FONTS} from '../../themes';

// route
import {DrawerContentScrollView, DrawerItem} from '@react-navigation/drawer';
import {useNavigationState} from '@react-navigation/native';

// svg icons
import DownArrow from '../../assets/svg/common/downArrow.svg';
import RightArrow from '../../assets/svg/common/rightArrow.svg';
import UpArrow from '../../assets/svg/common/upArrow.svg';
import Approvals from '../../assets/svg/drawer/cc/approvals.svg';
import ApprovalsWhite from '../../assets/svg/drawer/cc/approvalsWhite.svg';
import Assessment from '../../assets/svg/drawer/cc/assessment.svg';
import AssessmentWhite from '../../assets/svg/drawer/cc/assessmentWhite.svg';
import DataCollection from '../../assets/svg/drawer/cc/dataCollection.svg';
import DataCollectionWhite from '../../assets/svg/drawer/cc/dataCollectionWhite.svg';
import Event from '../../assets/svg/drawer/cc/events.svg';
import EventWhite from '../../assets/svg/drawer/cc/eventsWhite.svg';
import FarmerSvg from '../../assets/svg/drawer/cc/farmer.svg';
import FarmerWhiteSvg from '../../assets/svg/drawer/cc/farmerWhite.svg';
import PotentialiSvg from '../../assets/svg/drawer/cc/potential.svg';
import PotentialiWhiteSvg from '../../assets/svg/drawer/cc/potentialWhite.svg';
import Report from '../../assets/svg/drawer/cc/reportAnalytics.svg';
import ReportWhite from '../../assets/svg/drawer/cc/reportAnalyticsWhite.svg';
import Training from '../../assets/svg/drawer/cc/training.svg';
import TrainingWhite from '../../assets/svg/drawer/cc/trainingWhite.svg';
import CcVerification from '../../assets/svg/drawer/cc/verification.svg';
import CcVerificationWhite from '../../assets/svg/drawer/cc/verificationWhite.svg';
import Dashboard1 from '../../assets/svg/drawer/dashboard_1.svg';
import Dashboard2 from '../../assets/svg/drawer/dashboard_2.svg';
import Diffusion from '../../assets/svg/drawer/diffusion.svg';
import Notification1 from '../../assets/svg/drawer/notification_1.svg';
import Notification2 from '../../assets/svg/drawer/notification_2.svg';
import Settings1 from '../../assets/svg/drawer/settings_1.svg';
import Settings2 from '../../assets/svg/drawer/settings_2.svg';
import Support1 from '../../assets/svg/drawer/support_1.svg';
import Support2 from '../../assets/svg/drawer/support_2.svg';
import Approval from '../../assets/svg/drawer/tv/approval.svg';
import ApprovalActive from '../../assets/svg/drawer/tv/approvalActive.svg';
import FarmerJourney from '../../assets/svg/drawer/tv/farmerJourney.svg';
import FarmerJourneyActive from '../../assets/svg/drawer/tv/farmerJourneyActive.svg';
import ReportActive from '../../assets/svg/drawer/tv/reportActive.svg';
import Trace from '../../assets/svg/drawer/tv/trace.svg';
import TraceActive from '../../assets/svg/drawer/tv/traceActive.svg';
import Verification from '../../assets/svg/drawer/verification.svg';
import Logo from '../../assets/svg/logo/appLogo_3.svg';

// redux
import {useAppSelector} from '../../redux/hooks';

// utility
import {getInitials} from '../../utility/common';

type DiffusionListProps = {
  currentRoute: string;
  toggleSection: (section: string) => void;
  expandedSections: {[key: string]: boolean};
  navigation: any;
};

const Seperator = () => {
  return <View style={styles.seperator} />;
};

const CCDrawerList = ({
  currentRoute,
  navigation,
}: {
  currentRoute: string;
  navigation: any;
}) => {
  const eventIcon =
    currentRoute === 'cc_event_fieldOfficer' ? <EventWhite /> : <Event />;
  const potentialIcon =
    currentRoute === 'cc_PotentialFieldOfficer' ? (
      <PotentialiWhiteSvg />
    ) : (
      <PotentialiSvg />
    );
  const verificationIcon =
    currentRoute === 'CC_Participants_Verification_List' ? (
      <CcVerificationWhite />
    ) : (
      <CcVerification />
    );
  const dataCollectionIcon =
    currentRoute === 'cc_DataCollection' ? (
      <DataCollectionWhite />
    ) : (
      <DataCollection />
    );
  const assessmentIcon =
    currentRoute === 'cc_assessment_fieldOfficer' ? (
      <AssessmentWhite />
    ) : (
      <Assessment />
    );
  const trainingIcon =
    currentRoute === 'cc_trainingModuleList_fieldOfficer' ? (
      <TrainingWhite />
    ) : (
      <Training />
    );
  const farmerIcon =
    currentRoute === 'CC_ParticipantJourney' ? (
      <FarmerWhiteSvg />
    ) : (
      <FarmerSvg />
    );
     const auditIcon =
    currentRoute === 'cc_audit_fieldOfficer' ? (
      <AssessmentWhite />
    ) : (
      <Assessment />
    );
  const approvalIcon =
    currentRoute === 'CCApprovalsList' ? <ApprovalsWhite /> : <Approvals />;

  const reportsIcon =
    currentRoute === 'cc_reports_fieldOfficer' ? <ReportWhite /> : <Report />;
  return (
    <>
      <DrawerItem
        label="Events"
        onPress={() => {
          navigation.navigate('cc_event_fieldOfficer');
        }}
        icon={() => eventIcon}
        labelStyle={
          currentRoute === 'cc_event_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'cc_event_fieldOfficer' && styles.activeItem}
      />
      <DrawerItem
        label="Potential ISH"
        onPress={() => {
          navigation.navigate('cc_PotentialFieldOfficer');
        }}
        icon={() => potentialIcon}
        labelStyle={
          currentRoute === 'cc_PotentialFieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'cc_PotentialFieldOfficer' && styles.activeItem}
      />
      <DrawerItem
        label="Verification"
        onPress={() => {
          navigation.navigate('CC_Participants_Verification_List');
        }}
        icon={() => verificationIcon}
        labelStyle={
          currentRoute === 'CC_Participants_Verification_List'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={
          currentRoute === 'CC_Participants_Verification_List' &&
          styles.activeItem
        }
      />

      <DrawerItem
        label="Data Collection"
        onPress={() => {
          navigation.navigate('cc_DataCollection');
        }}
        icon={() => dataCollectionIcon}
        labelStyle={
          currentRoute === 'cc_DataCollection'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'cc_DataCollection' && styles.activeItem}
      />
      <DrawerItem
        label="Assessment"
        onPress={() => {
          navigation.navigate('cc_assessment_fieldOfficer');
        }}
        icon={() => assessmentIcon}
        labelStyle={
          currentRoute === 'cc_assessment_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={
          currentRoute === 'cc_assessment_fieldOfficer' && styles.activeItem
        }
      />
      <DrawerItem
        label="Training"
        onPress={() => {
          navigation.navigate('cc_trainingModuleList_fieldOfficer');
        }}
        icon={() => trainingIcon}
        labelStyle={
          currentRoute === 'cc_trainingModuleList_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={
          currentRoute === 'cc_trainingModuleList_fieldOfficer' &&
          styles.activeItem
        }
      />
       <DrawerItem
        label="Audit"
        onPress={() => {
          navigation.navigate('cc_audit_fieldOfficer');
        }}
        icon={() => auditIcon}
        labelStyle={
          currentRoute === 'cc_audit_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={
          currentRoute === 'cc_audit_fieldOfficer' && styles.activeItem
        }
      />
      <DrawerItem
        label="Farmer Journey"
        onPress={() => {
          navigation.navigate('CC_ParticipantJourney');
        }}
        icon={() => farmerIcon}
        labelStyle={
          currentRoute === 'CC_ParticipantJourney'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'CC_ParticipantJourney' && styles.activeItem}
      />
      <DrawerItem
        label="Approvals"
        onPress={() => {
          navigation.navigate('CCApprovalsList');
        }}
        icon={() => approvalIcon}
        labelStyle={
          currentRoute === 'CCApprovalsList'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'CCApprovalsList' && styles.activeItem}
      />
      <DrawerItem
        label="Reports & Analytics"
        onPress={() => {
          navigation.navigate('cc_reports_fieldOfficer');
        }}
        icon={() => reportsIcon}
        labelStyle={
          currentRoute === 'cc_reports_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'cc_reports_fieldOfficer' && styles.activeItem}
      />
    </>
  );
};

const TvDrawerList = ({
  currentRoute,
  navigation,
}: {
  currentRoute: string;
  navigation: any;
}) => {
  const traceIcon =
    currentRoute === 'tv_trace_fieldOfficer' ? <TraceActive /> : <Trace />;

  const approvalIcon =
    currentRoute === 'tv_approvals_fieldOfficer' ? (
      <ApprovalActive />
    ) : (
      <Approval />
    );

  const reportIcon =
    currentRoute === 'tv_reports_fieldOfficer' ? (
      <ReportActive />
    ) : (
      <Verification />
    );

  const farmerIcon =
    currentRoute === 'tv_participantJourney_fieldOfficer' ? (
      <FarmerJourneyActive />
    ) : (
      <FarmerJourney />
    );

  return (
    <>
      <DrawerItem
        label="Trace"
        onPress={() => {
          navigation.navigate('tv_trace_fieldOfficer');
        }}
        icon={() => traceIcon}
        labelStyle={
          currentRoute === 'tv_trace_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'tv_trace_fieldOfficer' && styles.activeItem}
      />
      <DrawerItem
        label="Approval"
        onPress={() => {
          navigation.navigate('tv_approvals_fieldOfficer');
        }}
        icon={() => approvalIcon}
        labelStyle={
          currentRoute === 'tv_approvals_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={
          currentRoute === 'tv_approvals_fieldOfficer' && styles.activeItem
        }
      />
      <DrawerItem
        label="Farmer Journey"
        onPress={() => {
          navigation.navigate('tv_participantJourney_fieldOfficer');
        }}
        icon={() => farmerIcon}
        labelStyle={
          currentRoute === 'tv_participantJourney_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={
          currentRoute === 'tv_participantJourney_fieldOfficer' &&
          styles.activeItem
        }
      />
      <DrawerItem
        label="Reports & Analytics"
        onPress={() => {
          navigation.navigate('tv_reports_fieldOfficer');
        }}
        icon={() => reportIcon}
        labelStyle={
          currentRoute === 'tv_reports_fieldOfficer'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'tv_reports_fieldOfficer' && styles.activeItem}
      />
    </>
  );
};

const DiffusionList: React.FC<DiffusionListProps> = ({
  currentRoute,
  toggleSection,
  expandedSections,
  navigation,
}) => {
  const supportRequestIcon =
    currentRoute === 'supportRequest' ? <Dashboard2 /> : <Dashboard1 />;
  return (
    <>
      <DropDownDrawerItem
        icon={<Diffusion />}
        label="Diffusion"
        options={diffusionItems}
        toggleSection={toggleSection}
        expandedSections={expandedSections}
        navigation={navigation}
        currentRoute={currentRoute}
      />

      {/* <DropDownDrawerItem
          icon={<VERIFICATION />}
          label="Verification"
          options={verificationItems}
        /> */}

      {/* <DrawerItem
        label="Support Request"
        onPress={() => navigation.navigate('supportRequest')}
        icon={() => supportRequestIcon}
        labelStyle={
          currentRoute === 'supportRequest'
            ? styles.activeLabelStyle
            : styles.labelStyle
        }
        style={currentRoute === 'supportRequest' && styles.activeItem}
      /> */}
    </>
  );
};

// user details component
const RenderUserDetails = ({
  navigation,
  userDetails,
}: {
  navigation: any;
  userDetails: any;
}) => {
  return (
    <View>
      <Seperator />
      <TouchableOpacity
        style={styles.userDetailsContainer}
        activeOpacity={0.5}
        onPress={() => {
          navigation.closeDrawer();
          navigation.navigate('fieldOfficer_profile');
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <View style={styles.letterProfile}>
            <Text style={[FONTS.txtStyleFuturaMedium(12, COLORS.primary)]}>
              {getInitials(userDetails?.name)}
            </Text>
          </View>
          <View style={{gap: moderateScale(3)}}>
            <Text style={styles.welcomeTxt}>Welcome back 👋</Text>
            <Text style={styles.userNameTxt}>{userDetails?.name}</Text>
          </View>
        </View>
        <View style={{marginRight: moderateScale(5)}}>
          <RightArrow />
        </View>
      </TouchableOpacity>
    </View>
  );
};

// DropDownDrawerItem component
const DropDownDrawerItem = ({
  icon,
  label,
  options,
  toggleSection,
  expandedSections,
  navigation,
  currentRoute,
}: {
  icon: any;
  label: string;
  options: {label: string; route: string}[];
  toggleSection: (section: string) => void;
  expandedSections: {[key: string]: boolean};
  navigation: any;
  currentRoute: string;
}) => {
  return (
    <>
      <TouchableOpacity
        style={styles.dropDownHeader}
        onPress={() => toggleSection(label)}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          {icon}
          <Text style={[styles.labelStyle, {marginLeft: moderateScale(10.5)}]}>
            {label}
          </Text>
        </View>
        {expandedSections[label] ? <UpArrow /> : <DownArrow />}
      </TouchableOpacity>
      {expandedSections[label] && (
        <View>
          {options.map(item => (
            <DrawerItem
              key={item.label}
              label={item.label}
              onPress={() => item?.route && navigation.navigate(item.route)}
              labelStyle={[
                currentRoute === item.route
                  ? styles.activeLabelStyle
                  : styles.labelStyle,
                {marginLeft: moderateScale(30)},
              ]}
              style={currentRoute === item.route && styles.activeItem}
            />
          ))}
        </View>
      )}
    </>
  );
};

const DrawerDesign = (props: any) => {
  const {navigation} = props;
  const {userDetails} = useAppSelector(state => state?.auth);
  const currentRoute = useNavigationState(state => {
    const activeRoute = state.routes[state.index];
    if (activeRoute.state) {
      return activeRoute.state.routes[activeRoute.state.index as any]?.name;
    }
    return activeRoute.name;
  });

  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({});

  const toggleSection = (section: string) => {
    setExpandedSections(prevState => ({
      ...prevState,
      [section]: !prevState[section],
    }));
  };

  const notificationIcon =
    currentRoute === 'notification' ? <Notification2 /> : <Notification1 />;
  const settingsIcon =
    currentRoute === 'settings' ? <Settings2 /> : <Settings1 />;

  const supportIcon = currentRoute === 'support' ? <Support2 /> : <Support1 />;

  const dashboardIcon =
    currentRoute === 'dashboard' ? <Dashboard2 /> : <Dashboard1 />;
  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{
        flex: 1,
      }}
      showsVerticalScrollIndicator={false}>
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <Logo />
        </View>
        <Seperator />
      </View>

      <ScrollView
        style={{flexGrow: 1}}
        contentContainerStyle={styles.contentContainer}>
        <DrawerItem
          label="Dashboard"
          onPress={() => navigation.navigate('dashboard')}
          icon={() => dashboardIcon}
          labelStyle={
            currentRoute === 'dashboard'
              ? styles.activeLabelStyle
              : styles.labelStyle
          }
          style={currentRoute === 'dashboard' && styles.activeItem}
        />

        {userDetails?.pillar === 'diffusion' && (
          <DiffusionList
            currentRoute={currentRoute}
            toggleSection={toggleSection}
            expandedSections={expandedSections}
            navigation={navigation}
          />
        )}

        {userDetails?.pillar === 'traceability_and_verification' && (
          <TvDrawerList currentRoute={currentRoute} navigation={navigation} />
        )}

        {userDetails?.pillar === 'certification_and_compliance' && (
          <CCDrawerList currentRoute={currentRoute} navigation={navigation} />
        )}
        {/* {isCC && (
          <CCDrawerList currentRoute={currentRoute} navigation={navigation} />
        )} */}
        <Seperator />

        <DrawerItem
          label="Notifications"
          onPress={() => navigation.navigate('notification')}
          icon={() => notificationIcon}
          labelStyle={
            currentRoute === 'notification'
              ? styles.activeLabelStyle
              : styles.labelStyle
          }
          style={currentRoute === 'notification' && styles.activeItem}
        />

        <DrawerItem
          label="Settings"
          onPress={() => navigation.navigate('settings')}
          icon={() => settingsIcon}
          labelStyle={
            currentRoute === 'settings'
              ? styles.activeLabelStyle
              : styles.labelStyle
          }
          style={currentRoute === 'settings' && styles.activeItem}
        />

        <DrawerItem
          label="Support"
          onPress={() => navigation.navigate('support')}
          icon={() => supportIcon}
          labelStyle={
            currentRoute === 'support'
              ? styles.activeLabelStyle
              : styles.labelStyle
          }
          style={currentRoute === 'support' && styles.activeItem}
        />
      </ScrollView>

      <RenderUserDetails navigation={navigation} userDetails={userDetails} />
    </DrawerContentScrollView>
  );
};

export default DrawerDesign;

const diffusionItems = [
  {label: 'Event', route: 'diffusion_event_fieldOfficer'},
  {label: 'Survey', route: 'diffusion_survey_fieldOfficer'},
  {label: 'Training', route: 'diffusion_trainingDashboard_fieldOfficer'},
  {
    label: 'Participants Journey',
    route: 'diffusion_participantsJourneyList_fieldOfficer',
  },
  {label: 'Approvals', route: 'diffusion_approvals_fieldOfficer'},
  {label: 'Reports & Analytics', route: 'diffusion_reports_fieldOfficer'},
];

const verificationItems = [
  {label: 'Trace & Assess', route: 'tv_trace_fieldOfficer'},
  {
    label: 'Participants Journey',
    route: 'tv_participantJourney_fieldOfficer',
  },
  {label: 'Approval', route: 'tv_approvals_fieldOfficer'},
  {label: 'Analytics & Reports', route: 'tv_reports_fieldOfficer'},
];
